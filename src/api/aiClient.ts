import { portalData } from '../data/dataLoader';
import type {
  AiExplainPayload,
  AiHealthStatus,
  AiReportData,
  EnrichedQuestion,
  OptionKey,
  QuestionAuditReport,
  SubjectId,
} from '../types';

const BROWSER_KEY_STORAGE = 'ekys_gemini_browser_key_v1';
const BROWSER_MODEL_STORAGE = 'ekys_gemini_browser_model_v1';

interface StaticKbIndexModule {
  default?: AiHealthStatus['knowledgeBase'];
}

const staticKbModules = import.meta.glob<StaticKbIndexModule>('/knowledge_base/index.json', {
  eager: true,
});

function getStaticKbIndex(): AiHealthStatus['knowledgeBase'] {
  const first = Object.values(staticKbModules)[0];
  return first?.default ?? null;
}

export function getBrowserGeminiKey(): string {
  try {
    return window.localStorage.getItem(BROWSER_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setBrowserGeminiKey(key: string, model?: string) {
  try {
    if (key) window.localStorage.setItem(BROWSER_KEY_STORAGE, key);
    else window.localStorage.removeItem(BROWSER_KEY_STORAGE);
    if (model) window.localStorage.setItem(BROWSER_MODEL_STORAGE, model);
  } catch {
    // ignore storage errors
  }
}

export function getBrowserGeminiModel(): string {
  try {
    return window.localStorage.getItem(BROWSER_MODEL_STORAGE) || 'gemini-3.5-flash-lite';
  } catch {
    return 'gemini-3.5-flash-lite';
  }
}

function maskKey(k: string): string | null {
  if (!k) return null;
  if (k.length <= 10) return '****';
  return `${k.slice(0, 6)}...${k.slice(-4)}`;
}

class BackendUnavailableError extends Error {
  constructor() {
    super('Statik barındırma (GitHub Pages): Sunucu API yok, doğrudan tarayıcı AI modu kullanılacak.');
  }
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 30000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function apiJson<T>(url: string, options?: RequestInit): Promise<T> {
  const browserKey = getBrowserGeminiKey();
  const browserModel = getBrowserGeminiModel();
  const extraHeaders: Record<string, string> = {};
  if (browserKey) {
    extraHeaders['X-Gemini-Api-Key'] = browserKey;
    extraHeaders['X-Gemini-Model'] = browserModel;
  }

  let res: Response;
  try {
    res = await fetchWithTimeout(
      url,
      {
        headers: {
          'Content-Type': 'application/json',
          ...extraHeaders,
          ...(options?.headers || {}),
        },
        ...options,
      },
      35000
    );
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('İstek zaman aşımına uğradı (35 sn). Lütfen tekrar deneyin.');
    }
    throw new BackendUnavailableError();
  }

  const contentType = res.headers.get('content-type') || '';
  if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
    throw new BackendUnavailableError();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Sunucu hatası (${res.status})`);
  }
  return data as T;
}

function extractJsonFromText(text: string): Record<string, unknown> {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as Record<string, unknown>;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new Error('AI yanıtı geçerli JSON olarak ayrıştırılamadı.');
  }
}

function sanitizeSvg(svg: unknown): string {
  if (typeof svg !== 'string') return '';
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg')) return '';
  return trimmed
    .replace(/<(script|foreignObject|iframe|object|embed|style|use|image)[\s\S]*?(?:<\/\1>|\/?>)/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:xlink:)?href\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:/gi, '');
}

async function callGeminiDirect(prompt: string, expectJson = true, overrideKey?: string, overrideModel?: string) {
  const apiKey = (overrideKey ?? getBrowserGeminiKey()).trim();
  const preferredModel = (overrideModel ?? getBrowserGeminiModel()).trim() || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY tanımlı değil. Lütfen sağ üstteki "AI & Hafıza" penceresinden ücretsiz Google Gemini API anahtarınızı girin.'
    );
  }

  const modelsToTry = Array.from(
    new Set([preferredModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'])
  );
  let lastErr: Error | null = null;

  for (const m of modelsToTry) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        m
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: expectJson
              ? { responseMimeType: 'application/json', temperature: 0.45 }
              : { temperature: 0.5 },
          }),
        },
        35000
      );
      const json = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      if (!res.ok) {
        const msg = json?.error?.message || `Gemini API hatası (${res.status})`;
        // Do not retry other models on permanent client/auth/quota errors
        if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 429) {
          throw Object.assign(new Error(msg), { fatal: true });
        }
        throw new Error(msg);
      }
      const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (!text) throw new Error('Gemini boş yanıt döndürdü.');
      return { text, modelUsed: m };
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        lastErr = new Error('Gemini yanıtı zaman aşımına uğradı (35 sn).');
        break;
      }
      lastErr = e instanceof Error ? e : new Error(String(e));
      if ((e as { fatal?: boolean })?.fatal) break;
    }
  }

  throw lastErr || new Error('Gemini API çağrısı başarısız oldu.');
}

function buildBrowserContext(subjectId: string, unitId: string, maxChars = 11000): {
  text: string;
  sources: string[];
} {
  const matchingLessons = portalData.lessons.filter((l) => {
    const subOk = !subjectId || subjectId === 'all' || l.ders_id === subjectId;
    const unitOk = !unitId || unitId === 'all' || l.unit_id === unitId;
    return subOk && unitOk;
  });

  const matchingCards = portalData.flashcards.filter((c) => {
    const subOk = !subjectId || subjectId === 'all' || c.ders_id === subjectId;
    const unitOk = !unitId || unitId === 'all' || c.modul_id === unitId;
    return subOk && unitOk;
  });

  let acc = '';
  const sources: string[] = [];

  for (const l of matchingLessons) {
    const block = [
      `[Konu: ${l.baslik} — ${l.alt_baslik}]`,
      `Özet: ${l.ozet}`,
      ...l.kilit_maddeler.map((k) => `- ${k.baslik}: ${k.icerik}`),
      `Sınav Tuzağı: ${l.sinav_tuzagi}`,
      '',
    ].join('\n');
    if (acc.length + block.length > maxChars && acc.length > 0) break;
    acc += block + '\n';
    sources.push(`Portal Konu Hafızası: ${l.baslik}`);
  }

  for (const c of matchingCards.slice(0, 12)) {
    const block = `[Kavram: ${c.kavram}] ${c.tanim} | Karıştırılan (${c.karistirilan_kavram}): ${c.farki}\n`;
    if (acc.length + block.length > maxChars) break;
    acc += block;
  }

  return {
    text: acc.trim(),
    sources: sources.length > 0 ? sources : ['Portal Yerleşik EKYS Kaynak Hafızası'],
  };
}

export async function fetchAiHealth(): Promise<AiHealthStatus> {
  try {
    return await apiJson<AiHealthStatus>('/api/health');
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    const browserKey = getBrowserGeminiKey();
    const browserModel = getBrowserGeminiModel();
    return {
      ok: true,
      aiConfigured: Boolean(browserKey),
      model: browserModel,
      maskedKey: maskKey(browserKey),
      knowledgeBase: getStaticKbIndex(),
    };
  }
}

export async function saveGeminiConfig(apiKey: string, model?: string) {
  try {
    const res = await apiJson<{
      ok: boolean;
      model: string;
      maskedKey: string;
      storage?: 'env' | 'browser';
      message: string;
    }>('/api/ai/config', {
      method: 'POST',
      body: JSON.stringify({ apiKey, model }),
    });

    if (res.storage === 'browser') {
      setBrowserGeminiKey(apiKey.trim(), res.model);
    }
    return res;
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    const trimmed = apiKey.trim();
    if (!trimmed) {
      throw new Error('Lütfen geçerli bir Gemini API anahtarı girin.');
    }
    const targetModel = model || 'gemini-3.5-flash-lite';
    const { modelUsed } = await callGeminiDirect('Sadece "OK" yaz.', false, trimmed, targetModel);
    setBrowserGeminiKey(trimmed, modelUsed);
    return {
      ok: true,
      model: modelUsed,
      maskedKey: maskKey(trimmed) || '****',
      storage: 'browser' as const,
      message:
        'Gemini API anahtarı doğrulandı ve tarayıcı hafızasına kaydedildi (GitHub Pages doğrudan AI modu aktif).',
    };
  }
}

export async function triggerPdfReindex() {
  try {
    return await apiJson<{ ok: boolean; index: unknown }>('/api/pdfs/reindex', {
      method: 'POST',
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    throw new Error(
      'GitHub Pages statik modunda yeni PDF dosyaları yerel bilgisayarda `npm run index-pdfs` ile indekslenip GitHub deposuna push edilerek güncellenir.'
    );
  }
}

export async function fetchKbExcerpt(subjectId: string, unitId: string, q = '') {
  try {
    const params = new URLSearchParams({ subjectId, unitId, q });
    return await apiJson<{ text: string; sources: string[] }>(`/api/kb/excerpt?${params.toString()}`);
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    return buildBrowserContext(subjectId, unitId);
  }
}

export async function requestAiExplain(payload: {
  subjectId: string;
  unitId: string;
  topicTitle: string;
  conceptSummary: string;
  mode: 'simple' | 'another_example' | 'deeper_visual';
  userConfusion?: string;
}) {
  try {
    return await apiJson<{
      ok: boolean;
      modelUsed: string;
      sources: string[];
      data: AiExplainPayload;
    }>('/api/ai/explain', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    const ctx = buildBrowserContext(payload.subjectId, payload.unitId, 9000);
    const modeInstruction =
      payload.mode === 'another_example'
        ? 'Önceki anlatımdan tamamen FARKLI, okul müdürü veya öğretmenin günlük hayatından çok akılda kalıcı yepyeni bir hikâye/analoji kur ve bu örneği konuya adım adım bağla.'
        : payload.mode === 'deeper_visual'
          ? 'Konuyu özellikle birbiriyle karıştırılan noktaları karşılaştıran çok net bir görsel şema (SVG diyagram) ve adım adım mantık zinciri ile açıkla.'
          : 'Konuyu hiç bilmeyen birine anlatır gibi son derece sade, sıcak, akıcı ve net bir Türkçeyle basitleştirerek anlat.';

    const prompt = `Sen deneyimli bir MEB EKYS Eğitim Koçu, Görsel Öğrenme Tasarımcısı ve Ölçme-Değerlendirme Uzmanısın.
Kullanıcı aşağıdaki konuda "Anlamadım — Daha Basit & Görsel Anlat" butonuna tıkladı.

KONU BAŞLIĞI: ${payload.topicTitle}
MEVCUT ÖZET: ${payload.conceptSummary}
KULLANICININ TAKILDIĞI NOKTA: ${payload.userConfusion || 'Genel olarak daha basit ve görsel anlatım istiyor.'}
MOD: ${modeInstruction}

RESMÎ KAYNAK ÖZETİ (Yalnızca bu bilgilere sadık kal, bilgi uydurma):
${ctx.text || payload.conceptSummary}

Aşağıdaki kesin JSON şemasında Türkçe yanıt döndür:
{
  "headline": "Kısa, motive edici başlık",
  "simpleExplanation": "3-4 kısa paragrafta, akademik jargonu sadeleştirerek net anlatım",
  "dailyAnalogy": {
    "title": "Günlük Hayattan / Okuldan Analoji Başlığı",
    "story": "Somut günlük yaşam veya okul yönetimi örneği (3-4 cümle)"
  },
  "mnemonic": {
    "code": "TÜRKÇEDE GERÇEKTEN ANLAMLI ve akılda kalıcı kelime veya kısa ritmik cümle (ASLA anlamsız rastgele harf dizisi uydurma!)",
    "breakdown": "Şifrenin her kelimesinin veya baş harfinin net açılımı"
  },
  "keyTakeaways": ["Sınavda kurtarıcı 1. altın kural", "2. altın kural", "3. altın kural"],
  "svgDiagram": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 280'>... (#1E3A5F lacivert, #C9A227 altın, #F8FAFC kutular ve oklar kullanan, Türkçe metinleri taşmayan şematik bilgi diyagramı) ...</svg>"
}`;

    const { text, modelUsed } = await callGeminiDirect(prompt, true);
    const parsed = extractJsonFromText(text) as unknown as AiExplainPayload;
    parsed.svgDiagram = sanitizeSvg(parsed.svgDiagram);
    return {
      ok: true,
      modelUsed: `${modelUsed} (Doğrudan Tarayıcı)`,
      sources: ctx.sources,
      data: parsed,
    };
  }
}

export async function requestAiTest(payload: {
  subjectId: SubjectId;
  subjectName: string;
  unitId: string;
  unitTitle: string;
  topicFocus?: string;
  count: number;
  difficulty: 'mixed' | 1 | 2 | 3;
  questionType: 'karma' | 'kavram' | 'oncul' | 'senaryo';
  saveToDisk?: boolean;
}) {
  try {
    return await apiJson<{
      ok: boolean;
      modelUsed: string;
      sources: string[];
      savedFile: string | null;
      testTitle: string;
      questions: EnrichedQuestion[];
    }>('/api/ai/generate-test', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    const safeCount = Math.min(20, Math.max(3, Number(payload.count) || 10));
    const ctx = buildBrowserContext(payload.subjectId, payload.unitId, 12000);
    const diffInstruction =
      payload.difficulty === 'mixed'
        ? 'Zorluk dağılımı yaklaşık %30 Seviye 1 (Kavrama), %40 Seviye 2 (Öncüllü/Çeldiricili Analiz), %30 Seviye 3 (Okul yöneticisi/öğretmen senaryosu) olsun.'
        : `Tüm sorular Seviye ${payload.difficulty} zorluğunda olsun.`;
    const typeInstruction =
      payload.questionType === 'karma'
        ? 'kavram, oncul (I, II, III öncüllü) ve senaryo türlerini dengeli kullan.'
        : `Sorular ağırlıklı olarak "${payload.questionType}" türünde olsun.`;

    const prompt = `Sen deneyimli bir ÖSYM / MEB EKYS Ölçme-Değerlendirme Uzmanısın.
Aşağıdaki RESMÎ KAYNAK METNİNE %100 SADIK kalarak tam ${safeCount} adet özgün, yüksek ayırt edicilikte EKYS sorusu üret.

DERS: ${payload.subjectName} (${payload.subjectId})
ÜNİTE / KONU: ${payload.unitTitle} ${payload.topicFocus ? `— Özel Odak: ${payload.topicFocus}` : ''}
ZORLUK: ${diffInstruction}
SORU TÜRÜ: ${typeInstruction}

KESİN ÖSYM KURALLARI:
1. Yalnızca aşağıdaki kaynak bilgilerine dayan; kaynak dışı kanun maddesi, sayı veya kavram UYDURMA.
2. Her soru tam 5 şıklı (A, B, C, D, E) olmalıdır.
3. Çeldiriciler mutlaka gerçek kavramlardan/sürelerden/kurumlardan seçilmelidir.
4. Şık uzunlukları dengeli olmalı; düz metin sorularda DOĞRU CEVAP en uzun şık OLMAMALIDIR.
5. "Hepsi", "Hiçbiri", "Yukarıdakilerin tamamı" şıkları KESİNLİKLE KULLANILMAMALIDIR.
6. Olumsuz soru kökleri (**değildir**, **söylenemez**, **yer almaz**, **ulaşılamaz**, **yanlıştır**) MUTLAKA **kalın** markdown ile yazılmalıdır.
7. Doğru cevapları A, B, C, D, E şıklarına dengeli dağıt.
8. Her sorunun "aciklama" alanında önce doğru cevabın kaynak gerekçesi, ardından en güçlü çeldiricinin neden yanlış olduğu 2-3 net cümleyle yazılmalıdır.

KAYNAK METNİ:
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

    const { text, modelUsed } = await callGeminiDirect(prompt, true);
    const parsed = extractJsonFromText(text);
    const ts = Date.now();
    const rawQuestions = Array.isArray(parsed.sorular) ? (parsed.sorular as Record<string, unknown>[]) : [];

    const validQuestions: EnrichedQuestion[] = rawQuestions
      .filter((q) => {
        const s = q?.siklar as Record<string, unknown> | undefined;
        return (
          q &&
          typeof q.soru_metni === 'string' &&
          s &&
          s.A &&
          s.B &&
          s.C &&
          s.D &&
          s.E &&
          ['A', 'B', 'C', 'D', 'E'].includes(String(q.dogru_cevap))
        );
      })
      .map((q, idx) => {
        const s = q.siklar as Record<OptionKey, string>;
        const rawDiff = Number(q.zorluk);
        const zorluk = ([1, 2, 3, 4].includes(rawDiff) ? rawDiff : 2) as 1 | 2 | 3 | 4;
        const rawTur = String(q.tur || 'kavram');
        const tur = (['kavram', 'oncul', 'senaryo', 'pekistirme'].includes(rawTur)
          ? rawTur
          : 'kavram') as EnrichedQuestion['tur'];

        return {
          id: `ai-${payload.subjectId}-${ts}-s${String(idx + 1).padStart(2, '0')}`,
          kazanim: String(q.kazanim || payload.unitTitle),
          zorluk,
          tur,
          soru_metni: String(q.soru_metni),
          siklar: {
            A: String(s.A),
            B: String(s.B),
            C: String(s.C),
            D: String(s.D),
            E: String(s.E),
          },
          dogru_cevap: q.dogru_cevap as OptionKey,
          aciklama: String(q.aciklama || 'Kaynak metne göre doğru seçenek belirtilmiştir.'),
          ilgili_kavramlar:
            Array.isArray(q.ilgili_kavramlar) && q.ilgili_kavramlar.length > 0
              ? q.ilgili_kavramlar.map(String)
              : [payload.unitTitle],
          ders_id: payload.subjectId,
          ders_adi: payload.subjectName,
          modul_id: payload.unitId === 'all' ? payload.subjectId : payload.unitId,
          modul_adi: payload.unitTitle,
          test_no: 99,
          test_adi: String(parsed.test_adi || `AI Test — ${payload.unitTitle}`),
          fileKey: `ai-generated-${ts}`,
          isAiGenerated: true,
        };
      });

    if (validQuestions.length === 0) {
      throw new Error('Yapay zekâ geçerli soru üretemedi, lütfen tekrar deneyin.');
    }

    return {
      ok: true,
      modelUsed: `${modelUsed} (Doğrudan Tarayıcı)`,
      sources: ctx.sources,
      savedFile: null,
      testTitle: String(parsed.test_adi || `AI ÖSYM Testi — ${payload.unitTitle}`),
      questions: validQuestions,
    };
  }
}

export async function requestAiAnalysis(payload: {
  reportType: 'daily' | 'subject';
  targetSubjectName: string;
  metrics: Record<string, unknown>;
}) {
  try {
    return await apiJson<{
      ok: boolean;
      modelUsed: string;
      reportType: 'daily' | 'subject';
      generatedAt: string;
      report: AiReportData;
    }>('/api/ai/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    const prompt = `Sen MEB EKYS alanında uzmanlaşmış bir Yapay Zekâ Öğrenme Analisti ve Eğitim Koçusun.
Aşağıdaki gerçek öğrenci performans verilerini derinlemesine analiz et ve öğrenciye doğrudan hitap eden ("Sen" dili, motive edici ama son derece somut ve veri odaklı) bir ${
      payload.reportType === 'daily'
        ? 'GÜNLÜK ÇALIŞMA VE EKSİK ÖĞRENME RAPORU'
        : `${payload.targetSubjectName} KONU / DERS TEŞHİS RAPORU`
    } hazırla.

ÖĞRENCİNİN GERÇEK PERFORMANS VERİLERİ (JSON):
${JSON.stringify(payload.metrics, null, 2)}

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

    const { text, modelUsed } = await callGeminiDirect(prompt, true);
    const parsed = extractJsonFromText(text) as unknown as AiReportData;
    return {
      ok: true,
      modelUsed: `${modelUsed} (Doğrudan Tarayıcı)`,
      reportType: payload.reportType,
      generatedAt: new Date().toISOString(),
      report: parsed,
    };
  }
}

export async function requestQuestionAudit(payload: {
  questions: EnrichedQuestion[];
  subjectName: string;
  unitTitle: string;
}): Promise<{ ok: boolean; audit: QuestionAuditReport }> {
  try {
    return await apiJson<{ ok: boolean; audit: QuestionAuditReport }>('/api/ai/audit-questions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (!(err instanceof BackendUnavailableError)) throw err;
    const compact = payload.questions.map((q) => ({
      id: q.id,
      zorluk: q.zorluk,
      tur: q.tur,
      soru_metni: q.soru_metni,
      siklar: q.siklar,
      dogru_cevap: q.dogru_cevap,
      aciklama: q.aciklama,
    }));
    const prompt = `Sen kıdemli bir ÖSYM / MEB EKYS Soru Kalite Kontrol Denetçisisin.
Soruları tek tek denetle: tek doğru cevap, çeldirici gücü, dil açıklığı, açıklama kalitesi ve kaynak doğruluğu.
DERS: ${payload.subjectName} | ÜNİTE: ${payload.unitTitle}
SORULAR:
${JSON.stringify(compact, null, 2)}

SADECE şu JSON şemasında yanıt ver:
{
  "summary": "2 cümle genel kalite değerlendirmesi",
  "items": [{ "id": "soru-id", "score": 90, "status": "pass", "issues": [], "suggestion": "" }]
}`;
    const { text, modelUsed } = await callGeminiDirect(prompt, true);
    const parsed = extractJsonFromText(text);
    const rawItems = Array.isArray(parsed.items) ? (parsed.items as Record<string, unknown>[]) : [];
    const items = payload.questions.map((q) => {
      const found = rawItems.find((r) => String(r.id) === q.id);
      const score = typeof found?.score === 'number' ? Math.round(found.score) : 85;
      const issues = Array.isArray(found?.issues) ? found.issues.map(String) : [];
      const status: 'pass' | 'warn' | 'fail' =
        score < 60 ? 'fail' : score < 80 || issues.length > 0 ? 'warn' : 'pass';
      return {
        id: q.id,
        score,
        status,
        issues,
        suggestion: found?.suggestion ? String(found.suggestion) : '',
      };
    });
    const passedCount = items.filter((i) => i.status === 'pass').length;
    const warnCount = items.filter((i) => i.status === 'warn').length;
    const failCount = items.filter((i) => i.status === 'fail').length;
    const overallScore =
      items.length > 0 ? Math.round(items.reduce((a, i) => a + i.score, 0) / items.length) : 0;
    return {
      ok: true,
      audit: {
        overallScore,
        passedCount,
        warnCount,
        failCount,
        summary: String(parsed.summary || `${passedCount}/${items.length} soru onaylandı.`),
        items,
        auditedAt: new Date().toISOString(),
        modelUsed: `${modelUsed} (Doğrudan Tarayıcı)`,
      },
    };
  }
}
