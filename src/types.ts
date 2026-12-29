export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type QuestionType = 'kavram' | 'oncul' | 'senaryo' | 'pekistirme';

export type SubjectId =
  | 'genel-kultur'
  | 'inkilap-tarihi'
  | 'egitim-bilimleri'
  | 'tymm'
  | 'mevzuat';

export interface SubjectUnit {
  id: string;
  title: string;
}

export interface SubjectDefinition {
  id: SubjectId;
  code: string;
  name: string;
  shortName: string;
  examWeightPercent: number;
  examQuestionTarget: number; // Out of 80 questions in full EKYS mock
  description: string;
  units: SubjectUnit[];
}

export interface Question {
  id: string;
  kazanim: string;
  zorluk: 1 | 2 | 3 | 4;
  tur: QuestionType;
  soru_metni: string;
  siklar: Record<OptionKey, string>;
  dogru_cevap: OptionKey;
  aciklama: string;
  ilgili_kavramlar: string[];
}

export interface TestFile {
  ders_id?: SubjectId;
  ders_adi?: string;
  modul_id: string;
  modul_adi: string;
  test_no: number;
  test_adi?: string;
  sorular: Question[];
}

export interface EnrichedQuestion extends Question {
  ders_id: SubjectId;
  ders_adi: string;
  modul_id: string;
  modul_adi: string;
  test_no: number;
  test_adi?: string;
  fileKey: string;
  isAiGenerated?: boolean;
}

export interface LoadedTest extends TestFile {
  ders_id: SubjectId;
  ders_adi: string;
  fileKey: string;
  isAiGenerated?: boolean;
  sorular: EnrichedQuestion[];
}

export interface Flashcard {
  id: string;
  ders_id?: SubjectId;
  modul_id: string;
  kavram: string;
  tanim: string;
  karistirilan_kavram: string;
  farki: string;
}

export interface EnrichedFlashcard extends Flashcard {
  ders_id: SubjectId;
}

export interface LessonKeyPoint {
  baslik: string;
  icerik: string;
  kodlama?: {
    kod: string;
    acilim: string;
  };
}

export interface InteractiveLesson {
  id: string;
  ders_id: SubjectId;
  unit_id: string;
  baslik: string;
  alt_baslik: string;
  sure_dk: number;
  ozet: string;
  kilit_maddeler: LessonKeyPoint[];
  sinav_tuzagi: string;
  gunluk_hayat_ornegi: {
    baslik: string;
    senaryo: string;
  };
  hafiza_sifresi: {
    kod: string;
    acilim: string;
    sembol: string;
  };
  basit_anlatim: {
    ozet: string;
    adimlar: string[];
  };
  mini_kontrol: {
    soru: string;
    secenekler: string[];
    dogru_index: number;
    aciklama: string;
  };
}

export interface ModuleDefinition {
  id: string;
  no: number;
  shortTitle: string;
  fullTitle: string;
  description: string;
}

export type QuizMode = 'study' | 'exam';

export type DifficultyFilter = 'mixed' | 1 | 2 | 3 | 4;

export interface QuestionAttempt {
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  lastResult: 'correct' | 'wrong';
  lastSelected: OptionKey;
  lastAttemptAt: string;
}

export interface ErrorPoolEntry {
  questionId: string;
  reasons: ('wrong' | 'unsure')[];
  addedAt: string;
  streak: number;
}

export interface DailyActivity {
  solved: number;
  correct: number;
  wrong: number;
  studySeconds: number;
}

export interface TestSessionRecord {
  id: string;
  title: string;
  dersId: SubjectId | 'all';
  modulId: string;
  mode: QuizMode;
  isReinforcement: boolean;
  isMockExam?: boolean;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  accuracy: number;
  durationSeconds: number;
  completedAt: string;
}

export type FlashcardStatus = 'learned' | 'review';

export interface AiExplainPayload {
  headline: string;
  simpleExplanation: string;
  dailyAnalogy: {
    title: string;
    story: string;
  };
  mnemonic: {
    code: string;
    breakdown: string;
  };
  keyTakeaways: string[];
  svgDiagram: string;
}

export interface AiReportData {
  headline: string;
  executiveSummary: string;
  readinessScore: number;
  strengths: { area: string; detail: string }[];
  criticalGaps: {
    subjectId: string;
    unitId: string;
    topic: string;
    diagnosis: string;
    priority: string;
  }[];
  errorPatternAnalysis: string;
  studyPrescription: {
    step: number;
    title: string;
    action: string;
    estimatedMinutes: number;
  }[];
  coachNote: string;
}

export interface SavedAiReport {
  id: string;
  reportType: 'daily' | 'subject';
  targetSubjectName: string;
  generatedAt: string;
  modelUsed: string;
  report: AiReportData;
}

export interface StudyState {
  version: 2;
  attempts: Record<string, QuestionAttempt>;
  errorPool: Record<string, ErrorPoolEntry>;
  dailyLog: Record<string, DailyActivity>;
  sessions: TestSessionRecord[];
  flashcardStatus: Record<string, FlashcardStatus>;
  completedLessons: Record<string, boolean>;
  aiReports: SavedAiReport[];
  customAiTests: LoadedTest[];
  clearedCount: number;
  favoriteQuestions?: Record<string, string>;
}

export interface ActiveQuizConfig {
  title: string;
  subtitle: string;
  dersId: SubjectId | 'all';
  modulId: string;
  mode: QuizMode;
  isReinforcement: boolean;
  isMockExam?: boolean;
  timeLimitSeconds?: number;
  questions: EnrichedQuestion[];
}

export interface AiHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  model: string;
  maskedKey: string | null;
  knowledgeBase: {
    sources: {
      fileName: string;
      folder: string;
      pages: number;
      chars: number;
      indexedAt: string;
    }[];
    unitCount: number;
    totalChunks: number;
    generatedAt: string;
  } | null;
}

export interface QuestionAuditItem {
  id: string;
  score: number;
  status: 'pass' | 'warn' | 'fail';
  issues: string[];
  suggestion?: string;
}

export interface QuestionAuditReport {
  overallScore: number;
  passedCount: number;
  warnCount: number;
  failCount: number;
  summary: string;
  items: QuestionAuditItem[];
  auditedAt: string;
  modelUsed: string;
}
