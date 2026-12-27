import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { runPdfIndexing } from '../scripts/index-pdfs.mjs';
import { resolveApiCredentials, runQualityAudit } from './core.mjs';

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, '.env');
const KB_DIR = path.join(ROOT, 'knowledge_base');
const CHUNKS_DIR = path.join(KB_DIR, 'chunks');
const DATA_DIR = path.join(ROOT, 'data');

dotenv.config({ path: ENV_PATH });

const app = express();
app.use(cors());
app.use(express.json({ limit: '4mb' }));

let runtimeApiKey = process.env.GEMINI_API_KEY || '';
let runtimeModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

function getAiClient() {
  if (!runtimeApiKey) return null;
  return new GoogleGenAI({ apiKey: runtimeApiKey });
}

function readKbIndex() {
  const p = path.join(KB_DIR, 'index.json');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function retrieveContext({ subjectId, unitId, query = '', maxChars = 14000 }) {
  const targetSubjects =
    subjectId && subjectId !== 'all'
      ? [subjectId]
      : ['genel-kultur', 'inkilap-tarihi', 'egitim-bilimleri', 'tymm', 'mevzuat', 'ek-kaynaklar'];

  let candidates = [];
  for (const sid of targetSubjects) {
    const file = path.join(CHUNKS_DIR, `${sid}.json`);
    if (!fs.existsSync(file)) continue;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    candidates.push(...(parsed.chunks || []));
  }

  if (unitId && unitId !== 'all') {
    const exact = candidates.filter((c) => c.unitId === unitId);
    if (exact.length > 0) candidates = exact;
  }

  const keywords = String(query || '')
    .toLocaleLowerCase('tr-TR')
    .split(/[^a-zçğıöşü0-9]+/)
    .filter((w) => w.length >= 3);

  if (keywords.length > 0) {
    candidates = candidates
      .map((c) => {
        const lower = (c.unitTitle + ' ' + c.content).toLocaleLowerCase('tr-TR');
        let score = 0;
        for (const kw of keywords) {
          if (lower.includes(kw)) score += 1;
        }
        return { c, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((x) => x.c);
  }

  let acc = '';
  const usedSources = new Set();
  for (const c of candidates) {
    const block = `[Kaynak: ${c.sourceFile} | ${c.unitTitle} | s.${c.pageRange}]\n${c.content}\n\n`;
    if (acc.length + block.length > maxChars && acc.length > 0) break;
    acc += block;
    usedSources.add(`${c.sourceFile} (${c.unitTitle}, s.${c.pageRange})`);
  }

  return {
    text: acc.trim(),
    sources: Array.from(usedSources),
  };
}

function extractJsonFromText(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('AI yanıtı geçerli JSON olarak ayrıştırılamadı.');
  }
}

function sanitizeSvg(svg) {
  if (typeof svg !== 'string') return '';
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg')) return '';
  // Strip any script tags or inline event handlers
  return trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

async function generateWithFallback(prompt, expectJson = true) {
  const ai = getAiClient();
  if (!ai) {
    const err = new Error('GEMINI_API_KEY tanımlı değil. Lütfen AI Ayarları bölümünden Gemini API anahtarınızı girin.');
    err.status = 400;
    throw err;
  }

  const modelsToTry = Array.from(
    new Set([runtimeModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'])
  );
  let lastError;
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: expectJson
          ? {
              responseMimeType: 'application/json',
              temperature: 0.45,
            }
          : { temperature: 0.5 },
      });
      return { text: response.text ?? '', modelUsed: model };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('Gemini API çağrısı başarısız oldu.');
}

// 1. Health & status
app.get('/api/health', (_req, res) => {
  const kb = readKbIndex();
  res.json({
    ok: true,
    aiConfigured: Boolean(runtimeApiKey),
    model: runtimeModel,
    maskedKey: runtimeApiKey
      ? `${runtimeApiKey.slice(0, 6)}...${runtimeApiKey.slice(-4)}`
      : null,
    knowledgeBase: kb
      ? {
          sources: kb.sources,
          unitCount: kb.units.length,
          totalChunks: kb.totalChunks,
          generatedAt: kb.generatedAt,
        }
      : null,
  });
});

// 2. Save / verify Gemini API Key into local .env
app.post('/api/ai/config', async (req, res) => {
  try {
    const { apiKey, model } = req.body || {};
    if (typeof apiKey !== 'string' || apiKey.trim().length < 15) {
      return res.status(400).json({ error: 'Geçerli bir Google Gemini API anahtarı giriniz.' });
    }
    const cleanKey = apiKey.trim();
    const cleanModel =
      (typeof model === 'string' && model.trim()) || runtimeModel || 'gemini-3.5-flash-lite';

    // Verify key works with a lightweight ping (with model fallback)
    const testAi = new GoogleGenAI({ apiKey: cleanKey });
    const candidates = Array.from(
      new Set([cleanModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'])
    );
    let verifiedModel = null;
    let lastVerifyErr = null;
    for (const candidate of candidates) {
      try {
        await testAi.models.generateContent({
          model: candidate,
          contents: 'Merhaba, tek kelimeyle "HAZIR" yaz.',
        });
        verifiedModel = candidate;
        break;
      } catch (e) {
        lastVerifyErr = e;
      }
    }
    if (!verifiedModel) {
      throw lastVerifyErr || new Error('Model doğrulanamadı.');
    }

    runtimeApiKey = cleanKey;
    runtimeModel = verifiedModel;

    const envLines = [
      `GEMINI_API_KEY=${cleanKey}`,
      `GEMINI_MODEL=${verifiedModel}`,
      `API_PORT=${process.env.API_PORT || 3001}`,
      '',
    ].join('\n');
    fs.writeFileSync(ENV_PATH, envLines, 'utf8');

    res.json({
      ok: true,
      model: runtimeModel,
      maskedKey: `${cleanKey.slice(0, 6)}...${cleanKey.slice(-4)}`,
      message: 'Google Gemini API anahtarı doğrulandı ve yerel .env dosyasına kaydedildi.',
    });
  } catch (err) {
    res.status(400).json({
      error: `API anahtarı doğrulanamadı: ${err?.message || 'Bilinmeyen hata'}`,
    });
  }
});

// 3. Re-index PDFs from `pdf kaynaklar/` and `kaynaklar/`
app.post('/api/pdfs/reindex', async (_req, res) => {
  try {
    const index = await runPdfIndexing();
    res.json({ ok: true, index });
  } catch (err) {
    res.status(500).json({ error: err?.message || 'PDF indeksleme hatası.' });
  }
});

// 4. Retrieve cleaned official PDF text excerpt for a unit
app.get('/api/kb/excerpt', (req, res) => {
  const { subjectId = 'all', unitId = 'all', q = '' } = req.query;
  const ctx = retrieveContext({
    subjectId: String(subjectId),
    unitId: String(unitId),
    query: String(q),
    maxChars: 8000,
  });
  res.json(ctx);
});

// 5. "Anlamadım" — Live AI Simplifier + Daily Analogy + Mnemonic + Inline SVG Visual
app.post('/api/ai/explain', async (req, res) => {
  try {
    const {
      subjectId = 'all',
      unitId = 'all',
      topicTitle = '',
      conceptSummary = '',
      mode = 'simple', // 'simple' | 'another_example' | 'deeper_visual'
      userConfusion = '',
    } = req.body || {};

    const ctx = retrieveContext({
      subjectId,
      unitId,
      query: `${topicTitle} ${userConfusion}`,
      maxChars: 10000,
    });

    const modeInstruction =
      mode === 'another_example'
        ? 'Önceki anlatımdan tamamen FARKLI, okul müdürü veya öğretmenin günlük hayatından çok akılda kalıcı yepyeni bir hikâye/analoji kur ve bu örneği konuya adım adım bağla.'
        : mode === 'deeper_visual'
          ? 'Konuyu özellikle birbiriyle karıştırılan noktaları karşılaştıran çok net bir görsel şema (SVG diyagram) ve adım adım mantık zinciri ile açıkla.'
          : 'Konuyu hiç bilmeyen birine anlatır gibi son derece sade, sıcak, akıcı ve net bir Türkçeyle basitleştirerek anlat.';

    const prompt = `Sen deneyimli bir MEB EKYS Eğitim Koçu, Görsel Öğrenme Tasarımcısı ve Ölçme-Değerlendirme Uzmanısın.
Kullanıcı aşağıdaki konuda "Anlamadım — Daha Basit & Görsel Anlat" butonuna tıkladı.

KONU BAŞLIĞI: ${topicTitle}
MEVCUT ÖZET: ${conceptSummary}
KULLANICININ TAKILDIĞI NOKTA (varsa): ${userConfusion || 'Genel olarak daha basit ve görsel anlatım istiyor.'}
MOD: ${modeInstruction}

RESMÎ KAYNAK METNİ (Yalnızca bu kaynaklara sadık kal, bilgi uydurma):
${ctx.text || conceptSummary}

Aşağıdaki kesin JSON şemasında Türkçe yanıt döndür:
{
  "headline": "Kısa, motive edici başlık",
  "simpleExplanation": "3-4 kısa paragrafta, akademik jargonu sadeleştirerek net anlatım",
  "dailyAnalogy": {
    "title": "Günlük Hayattan / Okuldan Analoji Başlığı",
    "story": "Somut günlük yaşam veya okul yönetimi örneği (3-4 cümle)"
  },
  "mnemonic": {
    "code": "Akılda kalıcı şifre / akrostiş / sembol kodlama",
    "breakdown": "Şifrenin her harfinin veya sembolünün açılımı"
  },
  "keyTakeaways": ["Sınavda kurtarıcı 1. altın kural", "2. altın kural", "3. altın kural"],
  "svgDiagram": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 280'>... (Temiz, yüksek kontrastlı, #1E3A5F lacivert, #C9A227 altın, #F8FAFC beyaz-gri kutular ve oklar kullanan, Türkçe metinleri taşmayan şematik bilgi diyagramı) ...</svg>"
}`;

    const { text, modelUsed } = await generateWithFallback(prompt, true);
    const parsed = extractJsonFromText(text);
    parsed.svgDiagram = sanitizeSvg(parsed.svgDiagram || '');

    res.json({
      ok: true,
      modelUsed,
      sources: ctx.sources,
      data: parsed,
    });
  } catch (err) {
    res.status(err?.status || 500).json({
      error: err?.message || 'Anlatım üretilirken bir hata oluştu.',
    });
  }
});

// 6. Unlimited AI ÖSYM Question Generator
app.post('/api/ai/generate-test', async (req, res) => {
  try {
    const {
      subjectId = 'tymm',
      subjectName = 'MEB Türkiye Yüzyılı Maarif Modeli',
      unitId = 'all',
      unitTitle = 'Genel',
      topicFocus = '',
      count = 10,
      difficulty = 'mixed', // 'mixed' | 1 | 2 | 3
      questionType = 'karma', // 'karma' | 'kavram' | 'oncul' | 'senaryo'
      saveToDisk = false,
    } = req.body || {};

    const safeCount = Math.min(20, Math.max(3, Number(count) || 10));
    const ctx = retrieveContext({
      subjectId,
      unitId,
      query: `${unitTitle} ${topicFocus}`,
      maxChars: 16000,
    });

    const diffInstruction =
      difficulty === 'mixed'
        ? 'Zorluk dağılımı yaklaşık %30 Seviye 1 (Kavrama), %40 Seviye 2 (Öncüllü/Çeldiricili Analiz), %30 Seviye 3 (Okul yöneticisi/öğretmen senaryosu) olsun.'
        : `Tüm sorular Seviye ${difficulty} zorluğunda olsun.`;

    const typeInstruction =
      questionType === 'karma'
        ? 'kavram, oncul (I, II, III öncüllü) ve senaryo türlerini dengeli kullan.'
        : `Sorular ağırlıklı olarak "${questionType}" türünde olsun.`;

    const prompt = `Sen deneyimli bir ÖSYM / MEB EKYS Ölçme-Değerlendirme Uzmanısın.
Aşağıdaki RESMÎ KAYNAK METNİNE %100 SADIK kalarak tam ${safeCount} adet özgün, yüksek ayırt edicilikte EKYS sorusu üret.

DERS: ${subjectName} (${subjectId})
ÜNİTE / KONU: ${unitTitle} ${topicFocus ? `— Özel Odak: ${topicFocus}` : ''}
ZORLUK: ${diffInstruction}
SORU TÜRÜ: ${typeInstruction}

KESİN ÖSYM KURALLARI:
1. Yalnızca aşağıdaki kaynak metnine dayan; kaynak dışı kanun maddesi, sayı veya kavram UYDURMA.
2. Her soru tam 5 şıklı (A, B, C, D, E) olmalıdır.
3. Çeldiriciler mutlaka metinde geçen diğer gerçek kavramlardan/sürelerden/kurumlardan seçilmelidir.
4. Şık uzunlukları dengeli olmalı; düz metin sorularda DOĞRU CEVAP en uzun şık OLMAMALIDIR.
5. "Hepsi", "Hiçbiri", "Yukarıdakilerin tamamı" şıkları KESİNLİKLE KULLANILMAMALIDIR.
6. Olumsuz soru kökleri (**değildir**, **söylenemez**, **yer almaz**, **ulaşılamaz**, **yanlıştır**) MUTLAKA **kalın** markdown ile yazılmalıdır.
7. Doğru cevapları A, B, C, D, E şıklarına dengeli dağıt.
8. Her sorunun "aciklama" alanında önce doğru cevabın kaynak referanslı gerekçesi, ardından en güçlü çeldiricinin neden yanlış olduğu 2-3 net cümleyle yazılmalıdır.

RESMÎ KAYNAK METNİ:
${ctx.text}

SADECE şu JSON formatında yanıt ver:
{
  "test_adi": "Açıklayıcı kısa test başlığı",
  "sorular": [
    {
      "id": "ai-1",
      "kazanim": "Ölçülen net kazanım",
      "zorluk": 1,
      "tur": "kavram",
      "soru_metni": "Soru metni...",
      "siklar": { "A": "...", "B": "...", "C": "...", "D": "...", "E": "..." },
      "dogru_cevap": "C",
      "aciklama": "2-3 cümlelik kaynak gerekçeli çözüm ve en güçlü çeldirici analizi.",
      "ilgili_kavramlar": ["Kavram 1", "Kavram 2"]
    }
  ]
}`;

    const { text, modelUsed } = await generateWithFallback(prompt, true);
    const parsed = extractJsonFromText(text);
    const ts = Date.now();
    const rawQuestions = Array.isArray(parsed.sorular) ? parsed.sorular : [];

    const validQuestions = rawQuestions
      .filter(
        (q) =>
          q &&
          q.soru_metni &&
          q.siklar &&
          q.siklar.A &&
          q.siklar.B &&
          q.siklar.C &&
          q.siklar.D &&
          q.siklar.E &&
          ['A', 'B', 'C', 'D', 'E'].includes(q.dogru_cevap)
      )
      .map((q, idx) => ({
        id: `ai-${subjectId}-${ts}-s${String(idx + 1).padStart(2, '0')}`,
        kazanim: String(q.kazanim || unitTitle),
        zorluk: [1, 2, 3, 4].includes(Number(q.zorluk)) ? Number(q.zorluk) : 2,
        tur: ['kavram', 'oncul', 'senaryo', 'pekistirme'].includes(q.tur) ? q.tur : 'kavram',
        soru_metni: String(q.soru_metni),
        siklar: {
          A: String(q.siklar.A),
          B: String(q.siklar.B),
          C: String(q.siklar.C),
          D: String(q.siklar.D),
          E: String(q.siklar.E),
        },
        dogru_cevap: q.dogru_cevap,
        aciklama: String(q.aciklama || 'Kaynak metne göre doğru seçenek belirtilmiştir.'),
        ilgili_kavramlar: Array.isArray(q.ilgili_kavramlar) && q.ilgili_kavramlar.length > 0
          ? q.ilgili_kavramlar.map(String)
          : [unitTitle],
        ders_id: subjectId,
        ders_adi: subjectName,
        modul_id: unitId === 'all' ? subjectId : unitId,
        modul_adi: unitTitle,
        test_no: 99,
        test_adi: parsed.test_adi || `AI Test — ${unitTitle}`,
        fileKey: `ai-generated-${ts}`,
        isAiGenerated: true,
      }));

    if (validQuestions.length === 0) {
      return res.status(500).json({ error: 'Yapay zekâ geçerli soru üretemedi, lütfen tekrar deneyin.' });
    }

    let savedFile = null;
    if (saveToDisk) {
      const aiDir = path.join(DATA_DIR, 'ai_tests');
      fs.mkdirSync(aiDir, { recursive: true });
      const fileName = `ai_${subjectId}_${ts}.json`;
      const payload = {
        ders_id: subjectId,
        ders_adi: subjectName,
        modul_id: unitId === 'all' ? subjectId : unitId,
        modul_adi: unitTitle,
        test_no: Math.floor((ts % 100000) / 100),
        test_adi: parsed.test_adi || `AI Test — ${unitTitle}`,
        sorular: validQuestions.map(({ ders_id, ders_adi, modul_id, modul_adi, test_no, test_adi, fileKey, isAiGenerated, ...rest }) => rest),
      };
      fs.writeFileSync(path.join(aiDir, fileName), JSON.stringify(payload, null, 2), 'utf8');
      savedFile = `data/ai_tests/${fileName}`;
    }

    res.json({
      ok: true,
      modelUsed,
      sources: ctx.sources,
      savedFile,
      testTitle: parsed.test_adi || `AI ÖSYM Testi — ${unitTitle}`,
      questions: validQuestions,
    });
  } catch (err) {
    res.status(err?.status || 500).json({
      error: err?.message || 'AI soru üretimi sırasında hata oluştu.',
    });
  }
});

// 7. Live AI Student Performance Diagnosis & Daily/Topic Report
app.post('/api/ai/analyze', async (req, res) => {
  try {
    const {
      reportType = 'daily', // 'daily' | 'subject'
      targetSubjectName = 'Tüm EKYS Dersleri',
      metrics = {},
    } = req.body || {};

    const prompt = `Sen MEB EKYS alanında uzmanlaşmış bir Yapay Zekâ Öğrenme Analisti ve Eğitim Koçusun.
Aşağıdaki gerçek öğrenci performans verilerini derinlemesine analiz et ve öğrenciye doğrudan hitap eden ("Sen" dili, motive edici ama son derece somut ve veri odaklı) bir ${
      reportType === 'daily' ? 'GÜNLÜK ÇALIŞMA VE EKSİK ÖĞRENME RAPORU' : `${targetSubjectName} KONU / DERS TEŞHİS RAPORU`
    } hazırla.

ÖĞRENCİNİN GERÇEK PERFORMANS VERİLERİ (JSON):
${JSON.stringify(metrics, null, 2)}

NOTLAR:
- Hedef EKYS başarı barajı %85'tir.
- Öğrencinin hangi derslerde, hangi kazanımlarda ve hangi zorluk seviyelerinde (Seviye 1 Kavrama / Seviye 2 Öncüllü / Seviye 3 Senaryo) zorlandığını net biçimde teşhis et.
- Henüz hiç çözmediği veya az çözdüğü dersleri de belirt.
- Uygulanabilir, somut çalışma reçetesi ve AI ile üretmesi gereken pekiştirme testlerini öner.

SADECE aşağıdaki JSON şemasında yanıt ver:
{
  "headline": "Raporun çarpıcı özet başlığı",
  "executiveSummary": "2-3 cümlelik genel durum ve %85 hedefine göre konum değerlendirmesi",
  "readinessScore": 72,
  "strengths": [
    { "area": "Güçlü ders/konu", "detail": "Neden güçlü olduğu (veri referanslı)" }
  ],
  "criticalGaps": [
    {
      "subjectId": "mevzuat",
      "unitId": "mev-657",
      "topic": "Eksik konu veya kazanım adı",
      "diagnosis": "Öğrencinin burada tam olarak nerede takıldığının analizi",
      "priority": "Yuksek"
    }
  ],
  "errorPatternAnalysis": "Yanlışların daha çok bilgi eksikliğinden mi, öncüllü analizden mi yoksa yönetici senaryosu yorumlamadan mı kaynaklandığına dair 2-3 cümlelik teşhis",
  "studyPrescription": [
    {
      "step": 1,
      "title": "Kısa eylem başlığı",
      "action": "Somut, hemen uygulanabilir çalışma adımı (ör. önce şifreli konu kartı, sonra 10 soruluk pekiştirme)",
      "estimatedMinutes": 20
    }
  ],
  "coachNote": "Kısa, samimi ve yüksek motivasyonlu EKYS koç kapanış notu"
}`;

    const { text, modelUsed } = await generateWithFallback(prompt, true);
    const parsed = extractJsonFromText(text);

    res.json({
      ok: true,
      modelUsed,
      reportType,
      generatedAt: new Date().toISOString(),
      report: parsed,
    });
  } catch (err) {
    res.status(err?.status || 500).json({
      error: err?.message || 'AI analiz raporu oluşturulurken hata oluştu.',
    });
  }
});

// 8. AI Question Quality Control Auditor
app.post('/api/ai/audit-questions', async (req, res) => {
  try {
    const creds = resolveApiCredentials(req);
    const result = await runQualityAudit({
      apiKey: creds.apiKey || runtimeApiKey,
      model: creds.model || runtimeModel,
      body: req.body,
    });
    res.json(result);
  } catch (err) {
    res.status(err?.status || 500).json({
      error: err?.message || 'Kalite kontrol denetimi sırasında hata oluştu.',
    });
  }
});

const PORT = Number(process.env.API_PORT || 3001);
app.listen(PORT, () => {
  console.log(`MEB EKYS AI API Server listening on http://localhost:${PORT} (Gemini configured: ${Boolean(runtimeApiKey)})`);
});
