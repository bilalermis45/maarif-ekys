import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const ROOT = process.cwd();
const KB_DIR = path.join(ROOT, 'knowledge_base');
const CHUNKS_DIR = path.join(KB_DIR, 'chunks');

export function readKbIndex() {
  const p = path.join(KB_DIR, 'index.json');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function retrieveContext({ subjectId, unitId, query = '', maxChars = 14000 }) {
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

export function extractJsonFromText(text) {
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

export function sanitizeSvg(svg) {
  if (typeof svg !== 'string') return '';
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg')) return '';
  return trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

export function resolveApiCredentials(req) {
  const headerKey =
    (typeof req?.headers?.['x-gemini-api-key'] === 'string' &&
      req.headers['x-gemini-api-key'].trim()) ||
    '';
  const headerModel =
    (typeof req?.headers?.['x-gemini-model'] === 'string' &&
      req.headers['x-gemini-model'].trim()) ||
    '';

  const apiKey = process.env.GEMINI_API_KEY || headerKey || '';
  const model = headerModel || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  return { apiKey, model };
}

export async function generateWithFallback({ apiKey, model, prompt, expectJson = true }) {
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY tanımlı değil. Lütfen sağ üstteki "AI & Hafıza" penceresinden ücretsiz Google Gemini API anahtarınızı girin.'
    );
    err.status = 400;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = Array.from(
    new Set([model, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'])
  );
  let lastError;
  for (const m of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: m,
        contents: prompt,
        config: expectJson
          ? { responseMimeType: 'application/json', temperature: 0.45 }
          : { temperature: 0.5 },
      });
      return { text: response.text ?? '', modelUsed: m };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('Gemini API çağrısı başarısız oldu.');
}

export async function runExplain({ apiKey, model, body }) {
  const {
    subjectId = 'all',
    unitId = 'all',
    topicTitle = '',
    conceptSummary = '',
    mode = 'simple',
    userConfusion = '',
  } = body || {};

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
    "code": "TÜRKÇEDE GERÇEKTEN ANLAMLI ve akılda kalıcı kelime veya kısa ritmik cümle (ör. KAYIP SAKAL, CAMİDE HALK, KEP, DEMET, 30 İdare 60 Meclis gibi — ASLA anlamsız rastgele harf dizisi uydurma!)",
    "breakdown": "Şifrenin her kelimesinin veya baş harfinin net açılımı"
  },
  "keyTakeaways": ["Sınavda kurtarıcı 1. altın kural", "2. altın kural", "3. altın kural"],
  "svgDiagram": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 280'>... (Temiz, yüksek kontrastlı, #1E3A5F lacivert, #C9A227 altın, #F8FAFC kutular ve oklar kullanan, Türkçe metinleri taşmayan şematik bilgi diyagramı) ...</svg>"
}`;

  const { text, modelUsed } = await generateWithFallback({ apiKey, model, prompt, expectJson: true });
  const parsed = extractJsonFromText(text);
  parsed.svgDiagram = sanitizeSvg(parsed.svgDiagram || '');

  return { ok: true, modelUsed, sources: ctx.sources, data: parsed };
}

export async function runGenerateTest({ apiKey, model, body }) {
  const {
    subjectId = 'tymm',
    subjectName = 'MEB Türkiye Yüzyılı Maarif Modeli',
    unitId = 'all',
    unitTitle = 'Genel',
    topicFocus = '',
    count = 10,
    difficulty = 'mixed',
    questionType = 'karma',
  } = body || {};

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

  const { text, modelUsed } = await generateWithFallback({ apiKey, model, prompt, expectJson: true });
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
      ilgili_kavramlar:
        Array.isArray(q.ilgili_kavramlar) && q.ilgili_kavramlar.length > 0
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
    const err = new Error('Yapay zekâ geçerli soru üretemedi, lütfen tekrar deneyin.');
    err.status = 500;
    throw err;
  }

  return {
    ok: true,
    modelUsed,
    sources: ctx.sources,
    savedFile: null,
    testTitle: parsed.test_adi || `AI ÖSYM Testi — ${unitTitle}`,
    questions: validQuestions,
  };
}

export async function runAnalyze({ apiKey, model, body }) {
  const {
    reportType = 'daily',
    targetSubjectName = 'Tüm EKYS Dersleri',
    metrics = {},
  } = body || {};

  const prompt = `Sen MEB EKYS alanında uzmanlaşmış bir Yapay Zekâ Öğrenme Analisti ve Eğitim Koçusun.
Aşağıdaki gerçek öğrenci performans verilerini derinlemesine analiz et ve öğrenciye doğrudan hitap eden ("Sen" dili, motive edici ama son derece somut ve veri odaklı) bir ${
    reportType === 'daily'
      ? 'GÜNLÜK ÇALIŞMA VE EKSİK ÖĞRENME RAPORU'
      : `${targetSubjectName} KONU / DERS TEŞHİS RAPORU`
  } hazırla.

ÖĞRENCİNİN GERÇEK PERFORMANS VERİLERİ (JSON):
${JSON.stringify(metrics, null, 2)}

NOTLAR:
- Hedef EKYS başarı barajı %85'tir.
- Öğrencinin hangi derslerde, hangi kazanımlarda ve hangi zorluk seviyelerinde zorlandığını net biçimde teşhis et.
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
      "action": "Somut, hemen uygulanabilir çalışma adımı",
      "estimatedMinutes": 20
    }
  ],
  "coachNote": "Kısa, samimi ve yüksek motivasyonlu EKYS koç kapanış notu"
}`;

  const { text, modelUsed } = await generateWithFallback({ apiKey, model, prompt, expectJson: true });
  const parsed = extractJsonFromText(text);

  return {
    ok: true,
    modelUsed,
    reportType,
    generatedAt: new Date().toISOString(),
    report: parsed,
  };
}

export function runDeterministicQuestionChecks(questions = []) {
  const NEG_RX = /(değildir|söylenemez|yer almaz|ulaşılamaz|bulunmaz|yanlıştır|beklenmez)\b/i;
  return questions.map((q) => {
    const issues = [];
    const s = q?.siklar || {};
    const keys = ['A', 'B', 'C', 'D', 'E'];

    if (!keys.every((k) => typeof s[k] === 'string' && s[k].trim().length > 0)) {
      issues.push('5 şıktan (A-E) en az biri eksik veya boş.');
    } else {
      for (const k of keys) {
        const low = s[k].toLocaleLowerCase('tr-TR');
        if (low.includes('hepsi') || low.includes('hiçbiri') || low.includes('tamamı')) {
          issues.push(`${k} şıkkında yasaklı ifade (hepsi/hiçbiri/tamamı) var.`);
        }
      }
      const isRoman = keys.every((k) => /^[IVX,\sveYalnız]+$/.test(s[k].trim()));
      if (!isRoman) {
        const lens = keys.map((k) => ({ k, len: s[k].trim().length }));
        const maxLen = Math.max(...lens.map((x) => x.len));
        const maxKeys = lens.filter((x) => x.len === maxLen).map((x) => x.k);
        if (maxKeys.length === 1 && maxKeys[0] === q.dogru_cevap) {
          issues.push(`Doğru cevap (${q.dogru_cevap}) tek başına en uzun şık.`);
        }
      }
    }

    if (NEG_RX.test(q?.soru_metni || '') && !/\*\*[^*]+\*\*/.test(q?.soru_metni || '')) {
      issues.push('Olumsuz soru kökü **kalın** yazılmamış.');
    }

    if (!q?.aciklama || String(q.aciklama).trim().length < 35) {
      issues.push('Açıklamalı çözüm yetersiz/çok kısa.');
    }

    return { id: q.id, issues };
  });
}

export async function runQualityAudit({ apiKey, model, body }) {
  const { questions = [], subjectName = 'MEB EKYS', unitTitle = 'Genel' } = body || {};
  if (!Array.isArray(questions) || questions.length === 0) {
    const err = new Error('Denetlenecek soru listesi boş.');
    err.status = 400;
    throw err;
  }

  const ruleChecks = runDeterministicQuestionChecks(questions);
  const compactQuestions = questions.map((q) => ({
    id: q.id,
    zorluk: q.zorluk,
    tur: q.tur,
    soru_metni: q.soru_metni,
    siklar: q.siklar,
    dogru_cevap: q.dogru_cevap,
    aciklama: q.aciklama,
  }));

  const prompt = `Sen kıdemli bir ÖSYM / MEB EKYS Soru Kalite Kontrol Denetçisisin.
Aşağıdaki soruların tamamını tek tek denetle:
- Tek ve kesin doğru cevap var mı?
- Çeldiriciler gerçek kavramlardan mı ve güçlü mü?
- Soru kökü açık, bilimsel ve Türkçe dil kurallarına uygun mu?
- Açıklama doğru cevabı ve çeldiriciyi net açıklıyor mu?
- Bilgi hatası veya uydurma madde/süre şüphesi var mı?

DERS: ${subjectName} | ÜNİTE: ${unitTitle}
SORULAR:
${JSON.stringify(compactQuestions, null, 2)}

SADECE şu JSON şemasında yanıt ver:
{
  "summary": "Genel kalite değerlendirmesi (2 cümle)",
  "items": [
    {
      "id": "soru-id",
      "score": 92,
      "status": "pass",
      "issues": [],
      "suggestion": ""
    }
  ]
}
Not: status değeri "pass" (80+), "warn" (60-79) veya "fail" (<60) olabilir.`;

  const { text, modelUsed } = await generateWithFallback({ apiKey, model, prompt, expectJson: true });
  const parsed = extractJsonFromText(text);
  const aiMap = new Map(
    (Array.isArray(parsed.items) ? parsed.items : []).map((it) => [String(it.id), it])
  );

  const items = questions.map((q) => {
    const rule = ruleChecks.find((r) => r.id === q.id)?.issues || [];
    const ai = aiMap.get(String(q.id));
    const aiIssues = Array.isArray(ai?.issues) ? ai.issues.map(String) : [];
    const mergedIssues = Array.from(new Set([...rule, ...aiIssues]));
    const baseScore = typeof ai?.score === 'number' ? Math.round(ai.score) : 85;
    const penalty = rule.length * 12;
    const score = Math.max(0, Math.min(100, baseScore - penalty));
    const status = score < 60 ? 'fail' : score < 80 || mergedIssues.length > 0 ? 'warn' : 'pass';
    return {
      id: String(q.id),
      score,
      status,
      issues: mergedIssues,
      suggestion: ai?.suggestion ? String(ai.suggestion) : '',
    };
  });

  const passedCount = items.filter((i) => i.status === 'pass').length;
  const warnCount = items.filter((i) => i.status === 'warn').length;
  const failCount = items.filter((i) => i.status === 'fail').length;
  const overallScore =
    items.length > 0 ? Math.round(items.reduce((acc, i) => acc + i.score, 0) / items.length) : 0;

  return {
    ok: true,
    audit: {
      overallScore,
      passedCount,
      warnCount,
      failCount,
      summary: String(
        parsed.summary ||
          `Denetim tamamlandı: ${passedCount}/${items.length} soru yüksek kalite onayından geçti.`
      ),
      items,
      auditedAt: new Date().toISOString(),
      modelUsed,
    },
  };
}
