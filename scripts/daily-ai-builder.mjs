import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {
  extractJsonFromText,
  generateWithFallback,
  retrieveContext,
} from '../server/core.mjs';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const REPORT_FILE = path.join(ROOT, 'raporlar', 'gunluk_gelistirme_raporu.md');

const SUBJECT_CATALOG = [
  {
    id: 'genel-kultur',
    name: 'Genel Kültür',
    prefix: 'gk',
    flashcardFile: 'kartlar_gk_ink.json',
    flashcardPrefix: 'kk-gk-',
    units: [
      { id: 'gk-tarih', title: 'Tarih (Kültür ve Medeniyet)' },
      { id: 'gk-cografya', title: 'Türkiye Coğrafyası' },
      { id: 'gk-guncel', title: 'Güncel Olaylar' },
    ],
  },
  {
    id: 'inkilap-tarihi',
    name: 'Atatürk İlkeleri ve İnkılap Tarihi',
    prefix: 'ink',
    flashcardFile: 'kartlar_gk_ink.json',
    flashcardPrefix: 'kk-ink-',
    units: [
      { id: 'ink-milli-mucadele', title: 'Millî Mücadele Hazırlık ve Cepheler' },
      { id: 'ink-inkilaplar-ilkeler', title: 'Atatürk İlkeleri, İnkılaplar ve Dış Politika' },
    ],
  },
  {
    id: 'egitim-bilimleri',
    name: 'Eğitim Bilimleri',
    prefix: 'eb',
    flashcardFile: 'kartlar_eb.json',
    flashcardPrefix: 'kk-eb-',
    units: [
      { id: 'eb-yonetim-denetim', title: 'Eğitim Yönetimi ve Denetimi' },
      { id: 'eb-insan-kaynaklari', title: 'Eğitimde İnsan Kaynakları Yönetimi' },
      { id: 'eb-yeterlilik', title: 'Eğitim Yöneticilerinin Yeterlilik Alanları' },
      { id: 'eb-uygulamalar', title: 'Eğitim ve Öğretim Uygulamaları' },
      { id: 'eb-okul-guvenligi', title: 'Okul Güvenliği, Sağlığı ve Kriz Yönetimi' },
    ],
  },
  {
    id: 'mevzuat',
    name: 'Mevzuat',
    prefix: 'mev',
    flashcardFile: 'kartlar_mevzuat.json',
    flashcardPrefix: 'kk-mev-',
    units: [
      { id: 'mev-anayasa', title: 'T.C. Anayasası' },
      { id: 'mev-222', title: '222 Sayılı İlköğretim ve Eğitim Kanunu' },
      { id: 'mev-657', title: '657 Sayılı Devlet Memurları Kanunu' },
      { id: 'mev-1739', title: '1739 Sayılı Millî Eğitim Temel Kanunu' },
      { id: 'mev-3071', title: '3071 Sayılı Dilekçe Hakkı Kanunu' },
      { id: 'mev-4483', title: '4483 Sayılı Memurların Yargılanması Kanunu' },
      { id: 'mev-4688', title: '4688 Sayılı Kamu Görevlileri Sendikaları Kanunu' },
      { id: 'mev-5018', title: '5018 Sayılı Kamu Malî Yönetimi Kanunu' },
      { id: 'mev-5442', title: '5442 Sayılı İl İdaresi Kanunu' },
      { id: 'mev-cbk1', title: '1 Sayılı Cumhurbaşkanlığı Kararnamesi (MEB)' },
    ],
  },
  {
    id: 'tymm',
    name: 'MEB Türkiye Yüzyılı Maarif Modeli',
    prefix: 'tymm',
    flashcardFile: 'kavram_kartlari.json',
    flashcardPrefix: 'kk-m',
    units: [
      { id: 'modul-1', title: 'Modül 1: Temel Yaklaşım ve Öğrenci Profili', filePrefix: 'm1' },
      { id: 'modul-2', title: 'Modül 2: Erdem-Değer-Eylem Çerçevesi', filePrefix: 'm2' },
      { id: 'modul-3', title: 'Modül 3: Beceriler Çerçevesi (KB, Eğilim, SDB, OB)', filePrefix: 'm3' },
      { id: 'modul-4', title: 'Modül 4: Öğrenme-Öğretme Yaşantıları', filePrefix: 'm4' },
      { id: 'modul-5', title: 'Modül 5: Farklılaştırma, Destekleme ve OTP', filePrefix: 'm5' },
      { id: 'modul-6', title: 'Modül 6: Öğrenme Kanıtları (Ölçme ve Değerlendirme)', filePrefix: 'm6' },
    ],
  },
];

const NEGATIVE_WORDS = [
  'değildir',
  'söylenemez',
  'yer almaz',
  'ulaşılamaz',
  'bulunmaz',
  'yanlıştır',
  'beklenmez',
];

function inferSubjectId(modulId = '', explicit = '') {
  if (explicit && SUBJECT_CATALOG.some((s) => s.id === explicit)) return explicit;
  if (modulId.startsWith('modul-')) return 'tymm';
  if (modulId.startsWith('gk-')) return 'genel-kultur';
  if (modulId.startsWith('ink-')) return 'inkilap-tarihi';
  if (modulId.startsWith('eb-')) return 'egitim-bilimleri';
  if (modulId.startsWith('mev-')) return 'mevzuat';
  return 'tymm';
}

function scanExistingBank() {
  const subjectTestCounts = Object.fromEntries(SUBJECT_CATALOG.map((s) => [s.id, 0]));
  const unitTestCounts = {};
  const prefixMaxTestNo = {};
  const existingStems = new Set();
  const existingQIds = new Set();
  const existingCardIds = new Set();
  const existingCardTerms = new Set();
  let totalTests = 0;
  let totalQuestions = 0;
  let totalCards = 0;

  for (const file of fs.readdirSync(DATA_DIR).sort()) {
    if (!file.endsWith('.json')) continue;
    const full = path.join(DATA_DIR, file);
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));

    if (Array.isArray(data.sorular)) {
      totalTests++;
      const sid = inferSubjectId(data.modul_id, data.ders_id);
      subjectTestCounts[sid] = (subjectTestCounts[sid] || 0) + 1;
      unitTestCounts[data.modul_id] = (unitTestCounts[data.modul_id] || 0) + 1;

      const match = file.match(/^([a-z0-9]+)_test(\d+)\.json$/i);
      if (match) {
        const pref = match[1].toLowerCase();
        const num = Number(match[2]);
        prefixMaxTestNo[pref] = Math.max(prefixMaxTestNo[pref] || 0, num);
      }

      for (const q of data.sorular) {
        totalQuestions++;
        if (q.id) existingQIds.add(q.id);
        if (q.soru_metni) {
          existingStems.add(String(q.soru_metni).trim().toLocaleLowerCase('tr-TR'));
        }
      }
    } else if (Array.isArray(data.kartlar)) {
      for (const c of data.kartlar) {
        totalCards++;
        if (c.id) existingCardIds.add(c.id);
        if (c.kavram) existingCardTerms.add(String(c.kavram).trim().toLocaleLowerCase('tr-TR'));
      }
    }
  }

  return {
    subjectTestCounts,
    unitTestCounts,
    prefixMaxTestNo,
    existingStems,
    existingQIds,
    existingCardIds,
    existingCardTerms,
    totalTests,
    totalQuestions,
    totalCards,
  };
}

function boldNegativeStems(text) {
  let out = String(text || '').trim();
  if (/\*\*[^*]+\*\*/.test(out)) return out;
  for (const word of NEGATIVE_WORDS) {
    const rx = new RegExp(`(?<!\\*)\\b(${word})\\b(?!\\*)`, 'gi');
    if (rx.test(out)) {
      out = out.replace(rx, '**$1**');
      break;
    }
  }
  return out;
}

function validateGeneratedQuestions(questions, existingStems) {
  const problems = [];
  if (!Array.isArray(questions) || questions.length !== 15) {
    return [`Beklenen 15 soru yerine ${questions?.length ?? 0} soru döndü.`];
  }

  const localStems = new Set();
  const diffs = { 1: 0, 2: 0, 3: 0 };

  questions.forEach((q, i) => {
    const label = `Soru ${i + 1}`;
    if (!q || typeof q.soru_metni !== 'string' || q.soru_metni.trim().length < 20) {
      problems.push(`${label}: soru_metni eksik veya çok kısa.`);
      return;
    }
    const norm = q.soru_metni.trim().toLocaleLowerCase('tr-TR');
    if (existingStems.has(norm) || localStems.has(norm)) {
      problems.push(`${label}: soru metni mevcut bir soruyla çakışıyor.`);
    }
    localStems.add(norm);

    const z = Number(q.zorluk);
    if (![1, 2, 3].includes(z)) {
      problems.push(`${label}: zorluk 1, 2 veya 3 olmalıdır (gelen: ${q.zorluk}).`);
    } else {
      diffs[z] += 1;
    }

    const s = q.siklar || {};
    const keys = ['A', 'B', 'C', 'D', 'E'];
    if (!keys.every((k) => typeof s[k] === 'string' && s[k].trim().length > 0)) {
      problems.push(`${label}: A-E şıklarından biri boş.`);
      return;
    }
    if (!keys.includes(q.dogru_cevap)) {
      problems.push(`${label}: dogru_cevap geçersiz (${q.dogru_cevap}).`);
      return;
    }

    for (const k of keys) {
      const low = s[k].toLocaleLowerCase('tr-TR');
      if (low.includes('hepsi') || low.includes('hiçbiri') || low.includes('tamamı')) {
        problems.push(`${label} ${k} şıkkında yasaklı ifade (hepsi/hiçbiri/tamamı) var.`);
      }
    }

    const isRoman = keys.every((k) => /^[IVX,\sveYalnız]+$/.test(s[k].trim()));
    if (!isRoman) {
      const lens = keys.map((k) => ({ k, len: s[k].trim().length }));
      const maxLen = Math.max(...lens.map((x) => x.len));
      const maxKeys = lens.filter((x) => x.len === maxLen).map((x) => x.k);
      if (maxKeys.length === 1 && maxKeys[0] === q.dogru_cevap) {
        problems.push(
          `${label}: doğru cevap (${q.dogru_cevap}, ${maxLen} karakter) tek başına en uzun şık — diğer bir çeldiriciyi aynı/biraz daha uzun yap veya doğru cevabı kısalt.`
        );
      }
    }

    if (
      /(değildir|söylenemez|yer almaz|ulaşılamaz|bulunmaz|yanlıştır|beklenmez)\b/i.test(
        q.soru_metni
      ) &&
      !/\*\*[^*]+\*\*/.test(q.soru_metni)
    ) {
      problems.push(`${label}: olumsuz soru kökü **kalın** yazılmamış.`);
    }
  });

  if (diffs[1] !== 4 || diffs[2] !== 6 || diffs[3] !== 5) {
    problems.push(
      `Zorluk dağılımı tam 4xS1, 6xS2, 5xS3 olmalı (gelen: S1=${diffs[1]}, S2=${diffs[2]}, S3=${diffs[3]}).`
    );
  }

  return problems;
}

function normalizeQuestion(q, idPrefix, idx) {
  const num = String(idx + 1).padStart(2, '0');
  const s = q.siklar || {};
  const tur = ['kavram', 'oncul', 'senaryo', 'pekistirme'].includes(q.tur)
    ? q.tur
    : Number(q.zorluk) === 3
      ? 'senaryo'
      : Number(q.zorluk) === 2
        ? 'oncul'
        : 'kavram';

  return {
    id: `${idPrefix}-s${num}`,
    kazanim: String(q.kazanim || 'EKYS kazanım analizi').trim(),
    zorluk: Number(q.zorluk),
    tur,
    soru_metni: boldNegativeStems(q.soru_metni),
    siklar: {
      A: String(s.A || '').trim(),
      B: String(s.B || '').trim(),
      C: String(s.C || '').trim(),
      D: String(s.D || '').trim(),
      E: String(s.E || '').trim(),
    },
    dogru_cevap: String(q.dogru_cevap || '').trim(),
    aciklama: String(q.aciklama || '').trim(),
    ilgili_kavramlar:
      Array.isArray(q.ilgili_kavramlar) && q.ilgili_kavramlar.length > 0
        ? q.ilgili_kavramlar.map((x) => String(x).trim()).filter(Boolean)
        : ['EKYS'],
  };
}

async function generateValidatedTest({
  apiKey,
  model,
  subject,
  unit,
  filePrefix,
  testNo,
  existingStems,
}) {
  const ctx = retrieveContext({
    subjectId: subject.id,
    unitId: unit.id,
    query: `${subject.name} ${unit.title}`,
    maxChars: 15500,
  });

  if (!ctx.text || ctx.text.length < 200) {
    console.warn(`[UYARI] ${subject.id}/${unit.id} için yeterli RAG metni bulunamadı.`);
    return null;
  }

  const basePrompt = `Sen deneyimli bir ÖSYM / MEB EKYS Ölçme-Değerlendirme Uzmanısın.
Aşağıdaki RESMÎ KAYNAK METNİNE %100 SADIK kalarak TAM 15 ADET özgün, yüksek ayırt edicilikte MEB EKYS sorusu üret.

DERS: ${subject.name} (${subject.id})
ÜNİTE: ${unit.title} (${unit.id})
TEST NO: ${testNo}

ZORUNLU ÖSYM VE DOĞRULAMA KURALLARI (TEK BİR İHLAL BİLE REDDEDİLİR):
1. TAM 15 SORU üret:
   - İlk 4 soru: zorluk = 1, tur = "kavram" (Temel/Kavrama)
   - Sonraki 6 soru: zorluk = 2, tur = "oncul" (I, II, III öncüllü veya yüksek çeldiricili analiz)
   - Son 5 soru: zorluk = 3, tur = "senaryo" (Okul müdürü / müdür yardımcısı / öğretmen uygulama senaryosu)
2. Her soruda TAM 5 şık (A, B, C, D, E) olmalıdır.
3. Çeldiriciler mutlaka metinde geçen gerçek kavramlardan/sürelerden/kurumlardan seçilmelidir; bilgi UYDURMA.
4. ŞIK UZUNLUK KURALI (KRİTİK): Romen rakamlı (Yalnız I, I ve II...) şıklar dışındaki TÜM sorularda, doğru cevabın karakter uzunluğu ASLA tek başına en uzun şık OLMAMALIDIR! En az bir yanlış çeldirici doğru cevaptan eşit veya daha uzun olmalıdır.
5. "Hepsi", "Hiçbiri", "Tamamı", "Yukarıdakilerin tamamı" ifadeleri HİÇBİR şıkta geçmemelidir.
6. Olumsuz soru kökleri (**değildir**, **söylenemez**, **yer almaz**, **ulaşılamaz**, **bulunmaz**, **yanlıştır**, **beklenmez**) MUTLAKA **kalın** markdown yıldızları içinde yazılmalıdır.
7. Doğru cevapları A, B, C, D, E şıklarına dengeli (her harf 3 kez) dağıt.
8. Her sorunun "aciklama" alanında önce doğru cevabın kaynak gerekçesi, ardından en güçlü çeldiricinin neden yanlış olduğu 2-3 net cümleyle yazılmalıdır.

RESMÎ KAYNAK METNİ:
${ctx.text}

SADECE geçerli JSON döndür:
{
  "test_adi": "Kısa ve açıklayıcı test başlığı",
  "sorular": [
    {
      "kazanim": "Ölçülen kazanım",
      "zorluk": 1,
      "tur": "kavram",
      "soru_metni": "Soru metni...",
      "siklar": { "A": "...", "B": "...", "C": "...", "D": "...", "E": "..." },
      "dogru_cevap": "B",
      "aciklama": "2-3 cümlelik kaynak gerekçeli açıklama ve çeldirici analizi.",
      "ilgili_kavramlar": ["Kavram 1", "Kavram 2"]
    }
  ]
}`;

  let currentPrompt = basePrompt;
  let lastModelUsed = model;

  for (let attempt = 1; attempt <= 3; attempt++) {
    console.log(
      `  -> [${filePrefix}_test${testNo}.json] Üretim denemesi ${attempt}/3 (${unit.title})...`
    );
    const { text, modelUsed } = await generateWithFallback({
      apiKey,
      model,
      prompt: currentPrompt,
      expectJson: true,
    });
    lastModelUsed = modelUsed;

    let parsed;
    try {
      parsed = extractJsonFromText(text);
    } catch (e) {
      currentPrompt = `${basePrompt}\n\nÖNCEKİ YANIT GEÇERSİZ JSON DÖNDÜ (${e.message}). Lütfen yalnızca geçerli JSON döndür.`;
      continue;
    }

    const idPrefix = `${filePrefix}-t${testNo}`;
    const normalized = (Array.isArray(parsed.sorular) ? parsed.sorular : []).map((q, idx) =>
      normalizeQuestion(q, idPrefix, idx)
    );
    const problems = validateGeneratedQuestions(normalized, existingStems);

    if (problems.length === 0) {
      return {
        modelUsed: lastModelUsed,
        fileName: `${filePrefix}_test${testNo}.json`,
        payload: {
          ders_id: subject.id,
          ders_adi: subject.name,
          modul_id: unit.id,
          modul_adi: unit.title,
          test_no: testNo,
          test_adi: String(parsed.test_adi || `${unit.title} — Test ${testNo}`).trim(),
          sorular: normalized,
        },
      };
    }

    console.warn(`     Doğrulama uyarısı (deneme ${attempt}): ${problems.slice(0, 4).join(' | ')}`);
    currentPrompt = `Aşağıdaki JSON testinde ÖSYM doğrulama hataları tespit edildi.
Lütfen SADECE belirtilen hataları düzelterek TAM 15 soruluk JSON nesnesini eksiksiz olarak yeniden döndür.

TESPİT EDİLEN HATALAR:
${problems.map((p) => `- ${p}`).join('\n')}

MEVCUT JSON:
${JSON.stringify({ test_adi: parsed.test_adi, sorular: normalized }, null, 2)}

SADECE düzeltilmiş geçerli JSON döndür.`;
  }

  return null;
}

async function generateFlashcards({
  apiKey,
  model,
  subject,
  unit,
  count,
  existingCardIds,
  existingCardTerms,
}) {
  if (count <= 0) return [];
  const ctx = retrieveContext({
    subjectId: subject.id,
    unitId: unit.id,
    query: `${subject.name} ${unit.title}`,
    maxChars: 11000,
  });
  if (!ctx.text) return [];

  const prompt = `Sen deneyimli bir MEB EKYS Eğitim Uzmanısın.
Aşağıdaki RESMÎ KAYNAK METNİNE %100 SADIK kalarak sınavda en çok karıştırılan kavramlardan oluşan TAM ${count} ADET karşılaştırmalı kavram kartı üret.

DERS: ${subject.name} (${subject.id})
ÜNİTE: ${unit.title} (${unit.id})

KURALLAR:
- Yalnızca kaynak metindeki gerçek kavram/kanun/ilke/süre bilgilerini kullan.
- Mevcut şu kavram başlıklarını TEKRAR ETME: ${Array.from(existingCardTerms).slice(-40).join(', ')}
- Her kartta "kavram", "tanim", "karistirilan_kavram" ve net ayrım yapan "farki" alanları bulunmalıdır.

KAYNAK METNİ:
${ctx.text}

SADECE şu JSON şemasında yanıt ver:
{
  "kartlar": [
    {
      "kavram": "Kavram Adı",
      "tanim": "Kaynak metne dayalı net tanım (1-2 cümle)",
      "karistirilan_kavram": "En çok karıştırılan diğer gerçek kavram",
      "farki": "İki kavram arasındaki ayırt edici fark (2 cümle)"
    }
  ]
}`;

  const { text } = await generateWithFallback({ apiKey, model, prompt, expectJson: true });
  const parsed = extractJsonFromText(text);
  const rawCards = Array.isArray(parsed.kartlar) ? parsed.kartlar : [];

  // Determine next numeric suffix for this subject's flashcard ID prefix
  let maxNum = 0;
  const rx = new RegExp(`^${subject.flashcardPrefix}(\\d+)$`, 'i');
  for (const id of existingCardIds) {
    const m = String(id).match(rx);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  }

  const created = [];
  for (const c of rawCards) {
    if (!c || !c.kavram || !c.tanim || !c.karistirilan_kavram || !c.farki) continue;
    const normTerm = String(c.kavram).trim().toLocaleLowerCase('tr-TR');
    if (existingCardTerms.has(normTerm)) continue;
    maxNum += 1;
    const newId = `${subject.flashcardPrefix}${String(maxNum).padStart(2, '0')}`;
    if (existingCardIds.has(newId)) continue;

    existingCardIds.add(newId);
    existingCardTerms.add(normTerm);
    created.push({
      id: newId,
      ders_id: subject.id,
      modul_id: unit.id,
      kavram: String(c.kavram).trim(),
      tanim: String(c.tanim).trim(),
      karistirilan_kavram: String(c.karistirilan_kavram).trim(),
      farki: String(c.farki).trim(),
    });
    if (created.length >= count) break;
  }

  return created;
}

function appendDailyReport({ subject, createdTests, createdCards, bankBefore, modelUsed }) {
  const istanbulNow = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const datePart = istanbulNow.slice(0, 10);
  const newTestsTotal = bankBefore.totalTests + createdTests.length;
  const addedQuestions = createdTests.reduce((acc, t) => acc + t.payload.sorular.length, 0);
  const newQuestionsTotal = bankBefore.totalQuestions + addedQuestions;
  const newCardsTotal = bankBefore.totalCards + createdCards.length;

  const lines = [
    '',
    '---',
    '',
    `## ${datePart} — GitHub Actions 7/24 Otomatik Geliştirme (${subject.name})`,
    '',
    `- **Çalışma Zamanı (İstanbul):** ${istanbulNow}`,
    `- **Kullanılan Model:** \`${modelUsed}\``,
    `- **Seçilen Öncelikli Ders:** ${subject.name} (\`${subject.id}\`)`,
    '',
    `### 1. Eklenen Yeni ÖSYM Testleri (+${addedQuestions} Soru)`,
    ...(createdTests.length > 0
      ? createdTests.map(
          (t) =>
            `- **\`data/${t.fileName}\`:** ${t.payload.test_adi} (\`${t.payload.modul_id}\`, 15 soru — 4×S1, 6×S2, 5×S3)`
        )
      : ['- Bu çalıştırmada yeni test eklenmedi.']),
    '',
    `### 2. Eklenen Karşılaştırmalı Kavram Kartları (+${createdCards.length} Kart)`,
    ...(createdCards.length > 0
      ? [
          `- **\`data/${subject.flashcardFile}\`:** ${createdCards
            .map((c) => `\`${c.id}\` (${c.kavram})`)
            .join(', ')}`,
        ]
      : ['- Bu çalıştırmada yeni kavram kartı eklenmedi.']),
    '',
    '### 3. Güncel Banka Durumu',
    `- **Toplam:** ${newTestsTotal} test | ${newQuestionsTotal} soru | ${newCardsTotal} kavram kartı`,
    '',
  ];

  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
  fs.appendFileSync(REPORT_FILE, lines.join('\n'), 'utf8');
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const requestedSubject = (process.env.TARGET_SUBJECT || 'auto').trim();
  const requestedTestCount = Math.min(4, Math.max(1, Number(process.env.TEST_COUNT || 2)));
  const requestedCardCount = Math.min(10, Math.max(0, Number(process.env.FLASHCARD_COUNT || 5)));
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

  const bank = scanExistingBank();

  // Select subject: either requested or the one with the fewest tests
  let subject = SUBJECT_CATALOG.find((s) => s.id === requestedSubject);
  if (!subject) {
    subject = [...SUBJECT_CATALOG].sort(
      (a, b) => (bank.subjectTestCounts[a.id] || 0) - (bank.subjectTestCounts[b.id] || 0)
    )[0];
  }

  // Pick least-covered units inside the chosen subject
  const sortedUnits = [...subject.units].sort(
    (a, b) => (bank.unitTestCounts[a.id] || 0) - (bank.unitTestCounts[b.id] || 0)
  );
  const chosenUnits = [];
  for (let i = 0; i < requestedTestCount; i++) {
    chosenUnits.push(sortedUnits[i % sortedUnits.length]);
  }

  console.log('=== EKYS 7/24 GÜNLÜK AI GELİŞTİRİCİ ===');
  console.log('Mevcut test sayıları:', bank.subjectTestCounts);
  console.log(`Seçilen ders: ${subject.name} (${subject.id})`);
  console.log(`Hedef üniteler (${chosenUnits.length} test):`, chosenUnits.map((u) => u.id));

  if (isDryRun) {
    for (const u of chosenUnits) {
      const ctx = retrieveContext({ subjectId: subject.id, unitId: u.id, maxChars: 2000 });
      console.log(`  [DRY-RUN] ${u.id}: RAG metni = ${ctx.text.length} karakter, kaynaklar = ${ctx.sources.length}`);
    }
    console.log('[DRY-RUN] Başarıyla doğrulandı. Gerçek üretim için GEMINI_API_KEY ile çalıştırın.');
    return;
  }

  if (!apiKey) {
    console.error(
      'HATA: GEMINI_API_KEY ortam değişkeni tanımlı değil! GitHub Secrets içine GEMINI_API_KEY ekleyin.'
    );
    process.exit(1);
  }

  const createdTests = [];
  let lastModelUsed = model;

  for (const unit of chosenUnits) {
    const filePrefix = unit.filePrefix || subject.prefix;
    const nextTestNo = (bank.prefixMaxTestNo[filePrefix] || 0) + 1;
    bank.prefixMaxTestNo[filePrefix] = nextTestNo;

    const result = await generateValidatedTest({
      apiKey,
      model,
      subject,
      unit,
      filePrefix,
      testNo: nextTestNo,
      existingStems: bank.existingStems,
    });

    if (result) {
      const outPath = path.join(DATA_DIR, result.fileName);
      fs.writeFileSync(outPath, JSON.stringify(result.payload, null, 2) + '\n', 'utf8');
      for (const q of result.payload.sorular) {
        bank.existingStems.add(q.soru_metni.trim().toLocaleLowerCase('tr-TR'));
      }
      lastModelUsed = result.modelUsed;
      createdTests.push(result);
      console.log(`  [OK] Yazıldı: data/${result.fileName}`);
    } else {
      console.warn(`  [ATLANDI] ${filePrefix}_test${nextTestNo}.json 3 denemede doğrulanamadı.`);
    }
  }

  // Generate flashcards for the primary unit
  const flashcardTargetUnit = chosenUnits[0];
  let createdCards = [];
  try {
    createdCards = await generateFlashcards({
      apiKey,
      model,
      subject,
      unit: flashcardTargetUnit,
      count: requestedCardCount,
      existingCardIds: bank.existingCardIds,
      existingCardTerms: bank.existingCardTerms,
    });

    if (createdCards.length > 0) {
      const fcPath = path.join(DATA_DIR, subject.flashcardFile);
      const fcData = fs.existsSync(fcPath)
        ? JSON.parse(fs.readFileSync(fcPath, 'utf8'))
        : { kartlar: [] };
      fcData.kartlar = [...(fcData.kartlar || []), ...createdCards];
      fs.writeFileSync(fcPath, JSON.stringify(fcData, null, 2) + '\n', 'utf8');
      console.log(`  [OK] +${createdCards.length} kart eklendi: data/${subject.flashcardFile}`);
    }
  } catch (err) {
    console.warn(`  [UYARI] Kavram kartı üretimi atlandı: ${err.message}`);
  }

  if (createdTests.length === 0 && createdCards.length === 0) {
    console.error('Hiçbir yeni geçerli içerik üretilemedi.');
    process.exit(1);
  }

  appendDailyReport({
    subject,
    createdTests,
    createdCards,
    bankBefore: bank,
    modelUsed: lastModelUsed,
  });
  console.log('[OK] Rapor güncellendi: raporlar/gunluk_gelistirme_raporu.md');
}

main().catch((err) => {
  console.error('Günlük geliştirici hatası:', err);
  process.exit(1);
});
