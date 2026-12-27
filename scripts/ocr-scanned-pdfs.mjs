/**
 * Taranmış (görüntü tabanlı) PDF kaynaklarını Gemini çok kipli modeliyle metne dönüştürür (OCR).
 * - Metin katmanı olmayan PDF'leri otomatik bulur.
 * - PDF'i küçük parçalara (varsayılan 16 sayfa) böler ve her parçayı Gemini'ye gönderir.
 * - Sonuçları knowledge_base/ocr/<slug>/part-XXX.txt olarak önbelleğe alır (yeniden başlatılabilir).
 *
 * Kullanım: node scripts/ocr-scanned-pdfs.mjs [--only "dosya adı parçası"] [--pages 16] [--concurrency 3]
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { PDFDocument } from 'pdf-lib';
import { GoogleGenAI } from '@google/genai';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const ROOT = process.cwd();
const OCR_DIR = path.join(ROOT, 'knowledge_base', 'ocr');
const SOURCE_DIRS = [path.join(ROOT, 'pdf kaynaklar'), path.join(ROOT, 'kaynaklar')];

const args = process.argv.slice(2);
const argVal = (name, def) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : def;
};
const ONLY = argVal('--only', '');
const PAGES_PER_PART = Number(argVal('--pages', '16'));
const CONCURRENCY = Number(argVal('--concurrency', '3'));
const MAX_INLINE_BYTES = 14 * 1024 * 1024;

const apiKey = (process.env.GEMINI_API_KEY || '').trim();
const MODELS = Array.from(
  new Set([process.env.GEMINI_OCR_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.5-flash'])
);

export function slugifyFileName(fileName) {
  const base = fileName.replace(/\.pdf$/i, '');
  const ascii = base
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  const hash = crypto.createHash('md5').update(fileName).digest('hex').slice(0, 6);
  return `${ascii}-${hash}`;
}

async function hasTextLayer(filePath) {
  let withText = 0;
  let checked = 0;
  await pdfParse(fs.readFileSync(filePath), {
    max: 12,
    pagerender: async (pd) => {
      const tc = await pd.getTextContent();
      const t = tc.items.map((i) => i.str).join('');
      checked++;
      if (t.trim().length > 60) withText++;
      return '';
    },
  });
  return checked > 0 && withText / checked >= 0.3;
}

const OCR_PROMPT = (startPage, endPage) => `Bu PDF parçası, MEB EKYS (Eğitim Kurumlarına Yönetici Seçme Sınavı) hazırlık kitabının ${startPage}-${endPage}. sayfalarıdır (taranmış görüntü).

GÖREV: Sayfalardaki TÜM Türkçe metni eksiksiz ve aslına sadık biçimde düz metne dönüştür (OCR).

KURALLAR:
- Her sayfanın başına tam olarak şu satırı yaz: === SAYFA <gerçek sayfa numarası> ===  (ilk sayfa ${startPage} kabul edilir, sırayla artar)
- Başlıkları "## Başlık" biçiminde koru; madde işaretlerini "- " ile yaz.
- Tabloları satır satır "Sütun1 | Sütun2" biçiminde yaz.
- Çoktan seçmeli sorularda soru kökünü, A) B) C) D) E) şıklarını ayrı satırlarda yaz; cevap anahtarı/çözüm varsa aynen aktar.
- Sayfa numarası, üst/alt bilgi, yayınevi reklamı ve dekoratif öğeleri ATLA.
- Yorum ekleme, özetleme, uydurma yapma. Okunamayan kısmı [okunamadı] diye işaretle.
- Boş/görsel ağırlıklı sayfa için yalnızca başlık satırını ve "[görsel sayfa]" yaz.`;

async function ocrPart(ai, pdfBytesBase64, startPage, endPage) {
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const model of MODELS) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType: 'application/pdf', data: pdfBytesBase64 } },
                { text: OCR_PROMPT(startPage, endPage) },
              ],
            },
          ],
          config: { temperature: 0, maxOutputTokens: 60000 },
        });
        const text = (res.text || '').trim();
        if (text.length < 40) throw new Error('Boş OCR yanıtı');
        return { text, model };
      } catch (e) {
        lastErr = e;
      }
    }
    await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
  }
  throw lastErr || new Error('OCR başarısız');
}

async function buildPartPdf(srcDoc, startIdx, endIdx) {
  const out = await PDFDocument.create();
  const indices = [];
  for (let i = startIdx; i < endIdx; i++) indices.push(i);
  const copied = await out.copyPages(srcDoc, indices);
  copied.forEach((p) => out.addPage(p));
  return Buffer.from(await out.save());
}

async function processFile(ai, file) {
  const slug = slugifyFileName(file.name);
  const outDir = path.join(OCR_DIR, slug);
  fs.mkdirSync(outDir, { recursive: true });

  const srcBytes = fs.readFileSync(file.fullPath);
  const srcDoc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const totalPages = srcDoc.getPageCount();

  fs.writeFileSync(
    path.join(outDir, 'meta.json'),
    JSON.stringify({ fileName: file.name, folder: file.folder, totalPages, pagesPerPart: PAGES_PER_PART }, null, 2)
  );

  // Build task list (split further if a part is too large for inline upload)
  const tasks = [];
  for (let s = 0; s < totalPages; s += PAGES_PER_PART) {
    tasks.push([s, Math.min(totalPages, s + PAGES_PER_PART)]);
  }

  let done = 0;
  let failed = 0;
  const queue = [...tasks];

  async function worker() {
    while (queue.length > 0) {
      const [s, e] = queue.shift();
      const partFile = path.join(outDir, `part-${String(s + 1).padStart(4, '0')}-${String(e).padStart(4, '0')}.txt`);
      if (fs.existsSync(partFile) && fs.statSync(partFile).size > 40) {
        done++;
        continue;
      }
      try {
        const bytes = await buildPartPdf(srcDoc, s, e);
        if (bytes.length > MAX_INLINE_BYTES && e - s > 1) {
          const mid = s + Math.ceil((e - s) / 2);
          queue.unshift([mid, e]);
          queue.unshift([s, mid]);
          continue;
        }
        const { text, model } = await ocrPart(ai, bytes.toString('base64'), s + 1, e);
        fs.writeFileSync(partFile, text, 'utf8');
        done++;
        console.log(`  [OK] ${file.name} s.${s + 1}-${e} (${model}, ${text.length} krk) — ${done}/${tasks.length}`);
      } catch (err) {
        failed++;
        console.warn(`  [HATA] ${file.name} s.${s + 1}-${e}: ${String(err?.message || err).slice(0, 160)}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return { slug, totalPages, failed };
}

async function main() {
  if (!apiKey) {
    console.error('GEMINI_API_KEY tanımlı değil (.env).');
    process.exit(1);
  }
  const ai = new GoogleGenAI({ apiKey });

  const files = [];
  for (const dir of SOURCE_DIRS) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!name.toLowerCase().endsWith('.pdf')) continue;
      if (/(scalping|forex|trading|crypto|bitcoin|borsa)/i.test(name)) continue;
      if (ONLY && !name.toLocaleLowerCase('tr-TR').includes(ONLY.toLocaleLowerCase('tr-TR'))) continue;
      files.push({ name, folder: path.basename(dir), fullPath: path.join(dir, name) });
    }
  }

  const scanned = [];
  for (const f of files) {
    try {
      if (!(await hasTextLayer(f.fullPath))) scanned.push(f);
    } catch {
      scanned.push(f);
    }
  }

  console.log(`Taranmış (OCR gereken) PDF sayısı: ${scanned.length}`);
  scanned.forEach((f) => console.log(` - ${f.name}`));

  const summary = [];
  for (const f of scanned) {
    console.log(`\n>>> OCR başlıyor: ${f.name}`);
    summary.push({ file: f.name, ...(await processFile(ai, f)) });
  }

  console.log('\n=== OCR ÖZETİ ===');
  for (const s of summary) {
    console.log(` - ${s.file}: ${s.totalPages} sayfa, başarısız parça: ${s.failed}`);
  }
}

if (process.argv[1]?.endsWith('ocr-scanned-pdfs.mjs')) {
  main().catch((err) => {
    console.error('OCR hatası:', err);
    process.exit(1);
  });
}
