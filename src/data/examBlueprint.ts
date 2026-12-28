import type { EnrichedQuestion, QuestionAttempt, SubjectId } from '../types';
import { SUBJECTS } from './dataLoader';

/**
 * 2027 MEB-EKYS resmî sınav planı (kılavuz beklentisi):
 * 80 çoktan seçmeli soru • 150 dakika • yanlışlar doğruları götürmez • 100 tam puan, baraj 60.
 */
export const EKYS_2027_BLUEPRINT = {
  totalQuestions: 80,
  durationMinutes: 150,
  passingScore: 60,
  wrongPenalty: false,
  distribution: [
    { subjectId: 'tymm' as SubjectId, percent: 30, questions: 24 },
    { subjectId: 'genel-kultur' as SubjectId, percent: 20, questions: 16 },
    { subjectId: 'mevzuat' as SubjectId, percent: 20, questions: 16 },
    { subjectId: 'inkilap-tarihi' as SubjectId, percent: 15, questions: 12 },
    { subjectId: 'egitim-bilimleri' as SubjectId, percent: 15, questions: 12 },
  ],
} as const;

export const SECONDS_PER_QUESTION = (EKYS_2027_BLUEPRINT.durationMinutes * 60) / EKYS_2027_BLUEPRINT.totalQuestions;

export type MockExamPreset =
  | { kind: 'full' }
  | { kind: 'half' }
  | { kind: 'subject'; subjectId: SubjectId };

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Bir dersin kotasını üniteler arasında dengeli, zorlukta %30/%40/%30 ve öncelikle çözülmemiş sorulardan seçer. */
function stemTokens(text: string): Set<string> {
  const stop = new Set([
    'bir', 've', 'ile', 'bu', 'da', 'de', 'için', 'göre', 'olan', 'olarak', 'aşağıdakilerden',
    'hangisidir', 'hangisi', 'hangileri', 'verilen', 'ilgili', 'sayılı', 'kanunu', 'maddesine',
  ]);
  const words = text
    .toLocaleLowerCase('tr-TR')
    .replace(/[^a-zçğıöşü0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w));
  return new Set(words);
}

function isNearDuplicate(a: Set<string>, b: Set<string>): boolean {
  if (!a.size || !b.size) return false;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const w of small) if (big.has(w)) inter++;
  return inter / (a.size + b.size - inter) >= 0.72;
}

function pickForSubject(
  pool: EnrichedQuestion[],
  quota: number,
  attempts: Record<string, QuestionAttempt>
): EnrichedQuestion[] {
  if (quota <= 0 || pool.length === 0) return [];

  const need: Record<number, number> = {
    1: Math.round(quota * 0.3),
    3: Math.round(quota * 0.3),
    2: 0,
  };
  need[2] = quota - need[1] - need[3];

  const byUnit = new Map<string, EnrichedQuestion[]>();
  for (const q of shuffle(pool)) {
    const list = byUnit.get(q.modul_id) ?? [];
    list.push(q);
    byUnit.set(q.modul_id, list);
  }
  const units = shuffle(Array.from(byUnit.keys()));
  const picked: EnrichedQuestion[] = [];
  const pickedTokens: Set<string>[] = [];

  let progressed = true;
  while (picked.length < quota && progressed) {
    progressed = false;
    for (const unit of units) {
      if (picked.length >= quota) break;
      const candidates = byUnit.get(unit);
      if (!candidates || candidates.length === 0) continue;

      candidates.sort((a, b) => {
        const needA = (need[a.zorluk] ?? 0) > 0 ? 1 : 0;
        const needB = (need[b.zorluk] ?? 0) > 0 ? 1 : 0;
        if (needA !== needB) return needB - needA;
        const solvedA = attempts[a.id]?.totalAttempts ? 1 : 0;
        const solvedB = attempts[b.id]?.totalAttempts ? 1 : 0;
        return solvedA - solvedB;
      });

      const chosenIdx = candidates.findIndex(
        (q) => !pickedTokens.some((pt) => isNearDuplicate(pt, stemTokens(q.soru_metni)))
      );
      if (chosenIdx === -1) continue;
      const [chosen] = candidates.splice(chosenIdx, 1);
      picked.push(chosen);
      pickedTokens.push(stemTokens(chosen.soru_metni));
      if (need[chosen.zorluk] !== undefined) need[chosen.zorluk] -= 1;
      progressed = true;
    }
  }

  // Kaynak ÖSYM kitapçık düzenine yakın: kolaydan zora
  return picked.sort((a, b) => a.zorluk - b.zorluk);
}

export function buildMockExam(
  preset: MockExamPreset,
  allQuestions: EnrichedQuestion[],
  attempts: Record<string, QuestionAttempt>
): { questions: EnrichedQuestion[]; title: string; subtitle: string; timeLimitSeconds: number } {
  const plan =
    preset.kind === 'subject'
      ? EKYS_2027_BLUEPRINT.distribution.filter((d) => d.subjectId === preset.subjectId)
      : EKYS_2027_BLUEPRINT.distribution.map((d) => ({
          ...d,
          questions: preset.kind === 'half' ? Math.round(d.questions / 2) : d.questions,
        }));

  const questions: EnrichedQuestion[] = [];
  for (const d of plan) {
    const pool = allQuestions.filter((q) => q.ders_id === d.subjectId);
    questions.push(...pickForSubject(pool, d.questions, attempts));
  }

  const total = questions.length;
  const timeLimitSeconds = Math.round(total * SECONDS_PER_QUESTION);
  const distText = plan
    .map((d) => {
      const s = SUBJECTS.find((x) => x.id === d.subjectId);
      return `${s?.code ?? d.subjectId} ${d.questions}`;
    })
    .join(' • ');

  if (preset.kind === 'subject') {
    const s = SUBJECTS.find((x) => x.id === preset.subjectId);
    return {
      questions,
      title: `${s?.name ?? preset.subjectId} — Branş Denemesi (${total} Soru)`,
      subtitle: `2027 EKYS ağırlığı • ${total} soru • ${Math.round(timeLimitSeconds / 60)} dk • Ünite ve zorluk dengeli`,
      timeLimitSeconds,
    };
  }

  return {
    questions,
    title:
      preset.kind === 'full'
        ? `2027 MEB-EKYS Tam Genel Deneme (${total} Soru)`
        : `2027 MEB-EKYS Yarım Deneme (${total} Soru)`,
    subtitle: `${distText} • ${Math.round(timeLimitSeconds / 60)} dk • Yanlış doğruyu götürmez`,
    timeLimitSeconds,
  };
}

/** EKYS puanı: 100 üzerinden, yanlışlar doğruları götürmez. */
export function computeEkysScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 1000) / 10;
}
