/**
 * Lightweight Turkish Web Speech API (TTS) helper.
 * - Normalizes Turkish EKYS / legal abbreviations for natural pronunciation.
 * - Splits long text into <=180-char sentence chunks to prevent Android Chrome's ~15s cutoff bug.
 */

export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function normalizeTurkishForSpeech(raw: string): string {
  return String(raw || '')
    .replace(/\*\*/g, '')
    .replace(/\bTYMM\b/g, 'Türkiye Yüzyılı Maarif Modeli')
    .replace(/\bDMK\b/g, 'Devlet Memurları Kanunu')
    .replace(/\bCBK\b/g, 'Cumhurbaşkanlığı Kararnamesi')
    .replace(/\bÖMK\b/g, 'Öğretmenlik Mesleği Kanunu')
    .replace(/\bTBMM\b/g, 'Türkiye Büyük Millet Meclisi')
    .replace(/\bAYM\b/g, 'Anayasa Mahkemesi')
    .replace(/\bHSK\b/g, 'Hâkimler ve Savcılar Kurulu')
    .replace(/\bBİM\b/g, 'Bölge İdare Mahkemesi')
    .replace(/\bTTKB\b/g, 'Talim ve Terbiye Kurulu Başkanlığı')
    .replace(/\bYEĞİTEK\b/g, 'Yenilik ve Eğitim Teknolojileri Genel Müdürlüğü')
    .replace(/\bMEB\b/g, 'Millî Eğitim Bakanlığı')
    .replace(/\bMEM\b/g, 'Millî Eğitim Müdürlüğü')
    .replace(/\bÖSYM\b/g, 'Ö S Y M')
    .replace(/\bEKYS\b/g, 'E K Y S')
    .replace(/\bOHAL\b/g, 'olağanüstü hâl')
    .replace(/\bKHK\b/g, 'kanun hükmünde kararname')
    .replace(/\b(?:md|m)\.\s*(\d+)/gi, 'madde $1')
    .replace(/\bvs\./gi, 'ile')
    .replace(/\bvb\./gi, 've benzeri')
    .replace(/\börn\./gi, 'örneğin')
    .replace(/\bdk\b/g, 'dakika')
    .replace(/%(\d+)/g, 'yüzde $1')
    .replace(/—|–/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoChunks(text: string, maxLen = 175): string[] {
  const clean = normalizeTurkishForSpeech(text);
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?:;])\s+/);
  const chunks: string[] = [];
  let buf = '';
  for (const s of sentences) {
    if (!s) continue;
    if ((buf + ' ' + s).trim().length <= maxLen) {
      buf = (buf + ' ' + s).trim();
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        // Fallback split by comma or spaces for very long sentences
        const parts = s.split(/,\s+/);
        let sub = '';
        for (const p of parts) {
          if ((sub + ', ' + p).length <= maxLen) {
            sub = sub ? `${sub}, ${p}` : p;
          } else {
            if (sub) chunks.push(sub);
            sub = p;
          }
        }
        buf = sub;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function pickTurkishVoice(): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const tr = voices.filter((v) => v.lang.toLowerCase().startsWith('tr'));
  if (!tr.length) return null;
  return (
    tr.find((v) => /google|natural|enhanced|yelda|emel|ahmet/i.test(v.name)) || tr[0]
  );
}

let activeRunId = 0;

export function stopSpeech(): void {
  activeRunId += 1;
  if (isTtsSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakTurkish(
  text: string,
  options: {
    rate?: number;
    onDone?: () => void;
    onError?: () => void;
  } = {}
): () => void {
  if (!isTtsSupported()) {
    options.onError?.();
    return () => {};
  }

  stopSpeech();
  const runId = ++activeRunId;
  const chunks = splitIntoChunks(text);
  if (chunks.length === 0) {
    options.onDone?.();
    return () => {};
  }

  const rate = options.rate ?? 1.05;
  const voice = pickTurkishVoice();

  const playIndex = (idx: number) => {
    if (runId !== activeRunId) return;
    if (idx >= chunks.length) {
      options.onDone?.();
      return;
    }
    const u = new SpeechSynthesisUtterance(chunks[idx]);
    u.lang = 'tr-TR';
    u.rate = rate;
    if (voice) u.voice = voice;
    u.onend = () => playIndex(idx + 1);
    u.onerror = (ev) => {
      if (runId !== activeRunId) return;
      if (ev.error === 'interrupted' || ev.error === 'canceled') return;
      options.onError?.();
    };
    window.speechSynthesis.speak(u);
  };

  playIndex(0);

  return () => {
    if (runId === activeRunId) stopSpeech();
  };
}
