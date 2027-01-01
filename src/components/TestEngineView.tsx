import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  Flag,
  KeyRound,
  Loader2,
  Maximize2,
  Minimize2,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Wand2,
  XCircle,
} from 'lucide-react';
import {
  type DrawStroke,
  type DrawTool,
  QuestionDrawCanvas,
  QuestionDrawToolbar,
} from './QuestionDrawOverlay';
import { ReportQuestionButton } from './ReportQuestionButton';
import { requestAiTest, requestQuestionAudit } from '../api/aiClient';
import { MODULE_MAP, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import {
  buildMockExam,
  computeEkysScore,
  EKYS_2027_BLUEPRINT,
  type MockExamPreset,
} from '../data/examBlueprint';
import type { AnswerOutcome } from '../state/useStudyStore';
import type {
  ActiveQuizConfig,
  AiHealthStatus,
  DifficultyFilter,
  EnrichedQuestion,
  LoadedTest,
  OptionKey,
  QuestionAuditReport,
  QuizMode,
  StudyState,
  SubjectId,
  TestSessionRecord,
} from '../types';
import { RichStem } from './RichStem';

export type EngineSubTab = 'bank' | 'ai-factory' | 'mock-exam';

export interface AiFactoryPrefill {
  subjectId: SubjectId;
  unitId: string;
  unitTitle: string;
  topicFocus: string;
}

interface TestEngineViewProps {
  state: StudyState;
  aiHealth: AiHealthStatus | null;
  allTests: LoadedTest[];
  allQuestions: EnrichedQuestion[];
  initialSubTab: EngineSubTab;
  initialSubjectFilter: SubjectId | 'all';
  initialModulFilter?: string;
  aiPrefill: AiFactoryPrefill | null;
  onClearAiPrefill: () => void;
  externalQuiz: ActiveQuizConfig | null;
  onClearExternalQuiz: () => void;
  onRecordAnswer: (
    questionId: string,
    selected: OptionKey,
    isCorrect: boolean,
    durationDeltaSec?: number
  ) => AnswerOutcome;
  onToggleUnsure: (questionId: string) => void;
  onToggleFavorite?: (questionId: string) => void;
  onRecordSession: (session: TestSessionRecord, addStudySeconds?: number) => void;
  onSaveCustomAiTest: (test: LoadedTest) => void;
  onGoToErrorPool: () => void;
  onOpenAiConfig: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

const DIFFICULTY_META: Record<number, { label: string; badge: string }> = {
  1: { label: 'Seviye 1 • Kavrama', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
  2: { label: 'Seviye 2 • Analiz', badge: 'bg-[#EEF2F7] text-[#1E3A5F] border-[#1E3A5F]/20' },
  3: { label: 'Seviye 3 • Senaryo', badge: 'bg-[#F6F1E3] text-[#7A5C1B] border-[#E2D5B5]' },
  4: { label: 'Seviye 4 • Sentez', badge: 'bg-purple-50 text-purple-800 border-purple-200' },
};

const TYPE_LABELS: Record<string, string> = {
  kavram: 'Kavram',
  oncul: 'Öncüllü',
  senaryo: 'Senaryo',
  pekistirme: 'Pekiştirme',
};

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TestEngineView: React.FC<TestEngineViewProps> = ({
  state,
  aiHealth,
  allTests,
  allQuestions,
  initialSubTab,
  initialSubjectFilter,
  initialModulFilter,
  aiPrefill,
  onClearAiPrefill,
  externalQuiz,
  onClearExternalQuiz,
  onRecordAnswer,
  onToggleUnsure,
  onToggleFavorite,
  onRecordSession,
  onSaveCustomAiTest,
  onGoToErrorPool,
  onOpenAiConfig,
}) => {
  const [subTab, setSubTab] = useState<EngineSubTab>(initialSubTab || 'bank');

  // Bank Setup states — default to 'tymm' when 'all' to prevent 200+ tests dumping at once
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(
    initialSubjectFilter && initialSubjectFilter !== 'all' ? initialSubjectFilter : 'tymm'
  );
  const [selectedUnit, setSelectedUnit] = useState<string>(initialModulFilter || 'all');
  const [selectedTestKey, setSelectedTestKey] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('mixed');
  const [mode, setMode] = useState<QuizMode>('study');

  // AI Factory states
  const [aiSubject, setAiSubject] = useState<SubjectId>('mevzuat');
  const [aiUnit, setAiUnit] = useState<string>('all');
  const [aiFocus, setAiFocus] = useState<string>('');
  const [aiCount, setAiCount] = useState<number>(10);
  const [aiDiff, setAiDiff] = useState<'mixed' | 1 | 2 | 3>('mixed');
  const [aiType, setAiType] = useState<'karma' | 'kavram' | 'oncul' | 'senaryo'>('karma');
  const [aiMode, setAiMode] = useState<QuizMode>('study');
  const [aiSaveDisk, setAiSaveDisk] = useState<boolean>(true);
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Active quiz states
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [outcomes, setOutcomes] = useState<Record<string, AnswerOutcome>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [auditReport, setAuditReport] = useState<QuestionAuditReport | null>(null);
  const [auditing, setAuditing] = useState<boolean>(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const recordedExamRef = useRef<boolean>(false);

  // Per-question drawing pen + Fullscreen Landscape mode
  const [drawTool, setDrawTool] = useState<DrawTool>('off');
  const [showDrawToolbar, setShowDrawToolbar] = useState<boolean>(false);
  const [drawColor, setDrawColor] = useState<string>('#1E3A5F');
  const [drawingsByQ, setDrawingsByQ] = useState<Record<string, DrawStroke[]>>({});
  const [showPalette, setShowPalette] = useState<boolean>(false);
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'blank' | 'all'>('all');
  const [isFullscreenQuiz, setIsFullscreenQuiz] = useState<boolean>(false);
  const quizContainerRef = useRef<HTMLDivElement>(null);

  const ACTIVE_QUIZ_SNAPSHOT_KEY = 'ekys_active_quiz_snapshot_v1';
  const [savedSnapshot, setSavedSnapshot] = useState<{
    quiz: ActiveQuizConfig;
    currentIndex: number;
    answers: Record<string, OptionKey>;
    elapsedSeconds: number;
    savedAt: string;
  } | null>(() => {
    try {
      const raw = window.localStorage.getItem('ekys_active_quiz_snapshot_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.quiz?.questions?.length > 0) return parsed;
    } catch {
      // ignore
    }
    return null;
  });
  const elapsedRef = useRef<number>(0);
  elapsedRef.current = elapsedSeconds;

  const exitFullscreenLandscape = async () => {
    try {
      const ori = screen.orientation as ScreenOrientation & { unlock?: () => void };
      ori?.unlock?.();
    } catch {
      // ignore unsupported orientation unlock
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // ignore
    }
    setIsFullscreenQuiz(false);
  };

  const toggleFullscreenLandscape = async () => {
    if (isFullscreenQuiz) {
      await exitFullscreenLandscape();
      return;
    }
    setIsFullscreenQuiz(true);
    try {
      if (quizContainerRef.current?.requestFullscreen) {
        await quizContainerRef.current.requestFullscreen();
      }
    } catch {
      // fallback: CSS fixed inset-0 fullscreen still works cleanly!
    }
    try {
      const ori = screen.orientation as ScreenOrientation & {
        lock?: (o: string) => Promise<void>;
      };
      if (ori?.lock) await ori.lock('landscape');
    } catch {
      // iOS Safari / desktop ignores lock gracefully
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreenQuiz) {
        // Keep CSS fullscreen unless explicitly toggled off
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isFullscreenQuiz]);

  const handleRunQualityAudit = async () => {
    if (!activeQuiz || auditing) return;
    setAuditError(null);
    setAuditing(true);
    try {
      const res = await requestQuestionAudit({
        questions: activeQuiz.questions.slice(0, 20),
        subjectName: activeQuiz.title,
        unitTitle: activeQuiz.subtitle,
      });
      setAuditReport(res.audit);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Kalite denetimi başarısız oldu.');
    } finally {
      setAuditing(false);
    }
  };

  useEffect(() => {
    if (!activeQuiz) {
      setSubTab(initialSubTab || 'bank');
      if (initialSubjectFilter && initialSubjectFilter !== 'all') {
        setSelectedSubject(initialSubjectFilter);
      }
      setSelectedUnit(initialModulFilter || 'all');
      setSelectedTestKey('all');
    }
  }, [initialSubTab, initialSubjectFilter, initialModulFilter, activeQuiz]);

  useEffect(() => {
    if (aiPrefill) {
      setActiveQuiz(null);
      setSubTab('ai-factory');
      setAiSubject(aiPrefill.subjectId);
      setAiUnit(aiPrefill.unitId || 'all');
      setAiFocus(aiPrefill.topicFocus || aiPrefill.unitTitle || '');
      setAiError(null);
      onClearAiPrefill();
    }
  }, [aiPrefill, onClearAiPrefill]);

  useEffect(() => {
    if (externalQuiz) {
      startQuizConfig(externalQuiz);
      onClearExternalQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalQuiz]);

  useEffect(() => {
    if (!activeQuiz || isFinished) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeQuiz, isFinished]);

  // Autosave active quiz progress on navigation/answer changes (NOT every second!)
  useEffect(() => {
    if (!activeQuiz || isFinished) return;
    try {
      const snap = {
        quiz: activeQuiz,
        currentIndex,
        answers,
        elapsedSeconds: elapsedRef.current,
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(ACTIVE_QUIZ_SNAPSHOT_KEY, JSON.stringify(snap));
    } catch {
      // ignore storage quota errors
    }
  }, [activeQuiz, isFinished, currentIndex, answers]);

  // Throttle elapsedSeconds persistence to every 15 seconds to avoid 1 Hz JSON serialization lag
  useEffect(() => {
    if (!activeQuiz || isFinished || elapsedSeconds === 0 || elapsedSeconds % 15 !== 0) return;
    try {
      const snap = {
        quiz: activeQuiz,
        currentIndex,
        answers,
        elapsedSeconds,
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(ACTIVE_QUIZ_SNAPSHOT_KEY, JSON.stringify(snap));
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSeconds]);

  // Auto-submit when exam timer hits 00:00
  useEffect(() => {
    if (!activeQuiz || isFinished || !activeQuiz.timeLimitSeconds) return;
    if (elapsedSeconds >= activeQuiz.timeLimitSeconds) {
      handleFinishQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSeconds, activeQuiz, isFinished]);

  useEffect(() => {
    if (activeQuiz && !isFinished) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentIndex, activeQuiz, isFinished]);

  const availableTests = useMemo(() => {
    return allTests
      .filter((t) => {
        if (t.ders_id !== selectedSubject) return false;
        if (selectedUnit !== 'all' && t.modul_id !== selectedUnit) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.modul_id !== b.modul_id) return a.modul_id.localeCompare(b.modul_id);
        return (a.test_no || 0) - (b.test_no || 0);
      });
  }, [allTests, selectedSubject, selectedUnit]);

  const previewQuestions = useMemo(() => {
    let pool: EnrichedQuestion[] = [];
    if (selectedTestKey !== 'all') {
      const found = availableTests.find((t) => t.fileKey === selectedTestKey);
      pool = found ? found.sorular : [];
    } else {
      pool = availableTests.flatMap((t) => t.sorular);
    }
    if (difficulty !== 'mixed') {
      pool = pool.filter((q) => q.zorluk === difficulty);
    }
    return pool;
  }, [availableTests, selectedTestKey, difficulty]);

  function startQuizConfig(config: ActiveQuizConfig) {
    setActiveQuiz(config);
    setCurrentIndex(0);
    setAnswers({});
    setOutcomes({});
    setShowPalette(false);
    setShowDrawToolbar(false);
    setDrawTool('off');
    setElapsedSeconds(0);
    setIsFinished(false);
    setReviewFilter('all');
    recordedExamRef.current = false;
  }

  const handleStartSelectedTest = () => {
    if (previewQuestions.length === 0) return;
    const subjTitle = SUBJECT_MAP[selectedSubject]?.name ?? selectedSubject;
    const testObj = availableTests.find((t) => t.fileKey === selectedTestKey);
    const title = testObj
      ? `${SUBJECT_MAP[testObj.ders_id]?.code ?? ''} • ${
          MODULE_MAP[testObj.modul_id]
            ? `Modül ${MODULE_MAP[testObj.modul_id].no}`
            : testObj.modul_adi
        } — Test ${testObj.test_no}`
      : `${subjTitle} — Karma Test`;
    const diffLabel =
      difficulty === 'mixed' ? 'Karışık Zorluk' : `Seviye ${difficulty}`;

    startQuizConfig({
      title,
      subtitle: `${testObj?.test_adi ?? subjTitle} • ${diffLabel}`,
      dersId: selectedSubject,
      modulId: selectedUnit,
      mode,
      isReinforcement: false,
      questions: previewQuestions,
    });
  };

  const handleGenerateAiTest = async () => {
    setAiError(null);
    if (!aiHealth?.aiConfigured) {
      onOpenAiConfig();
      return;
    }

    const subjObj = SUBJECT_MAP[aiSubject];
    const unitObj = subjObj.units.find((u) => u.id === aiUnit);

    setAiGenerating(true);
    try {
      const res = await requestAiTest({
        subjectId: aiSubject,
        subjectName: subjObj.name,
        unitId: aiUnit,
        unitTitle: unitObj?.title ?? `${subjObj.name} Genel`,
        topicFocus: aiFocus.trim(),
        count: aiCount,
        difficulty: aiDiff,
        questionType: aiType,
        saveToDisk: aiSaveDisk,
      });

      const customTest: LoadedTest = {
        ders_id: aiSubject,
        ders_adi: subjObj.name,
        modul_id: aiUnit === 'all' ? aiSubject : aiUnit,
        modul_adi: unitObj?.title ?? subjObj.name,
        test_no: state.customAiTests.length + 1,
        test_adi: res.testTitle,
        fileKey: `custom-ai-${Date.now()}`,
        isAiGenerated: true,
        sorular: res.questions,
      };
      onSaveCustomAiTest(customTest);

      startQuizConfig({
        title: res.testTitle,
        subtitle: `Canlı Gemini AI (${res.modelUsed}) • ${res.questions.length} ÖSYM Sorusu`,
        dersId: aiSubject,
        modulId: customTest.modul_id,
        mode: aiMode,
        isReinforcement: false,
        questions: res.questions,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI test üretimi başarısız oldu.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleStartMockExam = (preset: MockExamPreset) => {
    const exam = buildMockExam(preset, allQuestions, state.attempts);
    if (exam.questions.length === 0) return;

    startQuizConfig({
      title: exam.title,
      subtitle: exam.subtitle,
      dersId: preset.kind === 'subject' ? preset.subjectId : 'all',
      modulId: preset.kind === 'subject' ? `brans-${preset.subjectId}` : 'ekys-deneme',
      mode: 'exam',
      isReinforcement: false,
      isMockExam: true,
      timeLimitSeconds: exam.timeLimitSeconds,
      questions: exam.questions,
    });
  };

  const currentQuestion = activeQuiz?.questions[currentIndex] ?? null;

  const handleSelectOption = (opt: OptionKey) => {
    if (!activeQuiz || !currentQuestion || isFinished) return;
    if (activeQuiz.mode === 'study' && answers[currentQuestion.id]) return;

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt }));

    if (activeQuiz.mode === 'study') {
      const isCorrect = opt === currentQuestion.dogru_cevap;
      const outcome = onRecordAnswer(currentQuestion.id, opt, isCorrect, 0);
      setOutcomes((prev) => ({ ...prev, [currentQuestion.id]: outcome }));
    }
  };

  const handleFinishQuiz = () => {
    if (!activeQuiz || isFinished) return;

    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const nextOutcomes: Record<string, AnswerOutcome> = { ...outcomes };

    for (const q of activeQuiz.questions) {
      const chosen = answers[q.id];
      if (!chosen) {
        blank += 1;
        continue;
      }
      const isCorrect = chosen === q.dogru_cevap;
      if (isCorrect) correct += 1;
      else wrong += 1;

      if (activeQuiz.mode === 'exam' && !recordedExamRef.current) {
        nextOutcomes[q.id] = onRecordAnswer(q.id, chosen, isCorrect, 0);
      }
    }

    if (activeQuiz.mode === 'exam') {
      recordedExamRef.current = true;
      setOutcomes(nextOutcomes);
    }

    const accuracy =
      activeQuiz.questions.length > 0
        ? Math.round((correct / activeQuiz.questions.length) * 100)
        : 0;

    onRecordSession(
      {
        id: `sess-${Date.now()}`,
        title: activeQuiz.title,
        dersId: activeQuiz.dersId,
        modulId: activeQuiz.modulId,
        mode: activeQuiz.mode,
        isReinforcement: activeQuiz.isReinforcement,
        isMockExam: activeQuiz.isMockExam,
        total: activeQuiz.questions.length,
        correct,
        wrong,
        blank,
        accuracy,
        durationSeconds: elapsedSeconds,
        completedAt: new Date().toISOString(),
      },
      elapsedSeconds
    );

    try {
      window.localStorage.removeItem(ACTIVE_QUIZ_SNAPSHOT_KEY);
      setSavedSnapshot(null);
    } catch {
      // ignore
    }
    setReviewFilter(wrong > 0 ? 'wrong' : 'all');
    setIsFinished(true);
  };

  useEffect(() => {
    if (!activeQuiz || isFinished || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const upper = e.key.toUpperCase();
      if (OPTION_KEYS.includes(upper as OptionKey)) {
        handleSelectOption(upper as OptionKey);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        handleSelectOption(OPTION_KEYS[Number(e.key) - 1]);
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(activeQuiz.questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuiz, isFinished, currentQuestion, answers]);

  // =========================================================================
  // 1. SETUP VIEW (3 Sub-Tabs: Bank / AI Factory / Mock Exam)
  // =========================================================================
  if (!activeQuiz) {
    const selectedSubjectObj = SUBJECT_MAP[selectedSubject] ?? SUBJECTS[0];
    const aiSubjectObj = SUBJECT_MAP[aiSubject];

    return (
      <div className="space-y-6">
        {/* Sub-tab Switcher */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#E6E2DA] bg-white p-3.5 sm:p-4">
          <div className="inline-flex flex-nowrap overflow-x-auto no-scrollbar rounded-xl bg-[#F2EFE9] p-1 gap-1">
            <button
              onClick={() => setSubTab('bank')}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer tabular-nums ${
                subTab === 'bank'
                  ? 'bg-white text-[#1E3A5F]'
                  : 'text-[#525866] hover:text-[#1E2430]'
              }`}
            >
              <FileText className="h-4 w-4" />
              Hazır Testler ({allTests.length})
            </button>
            <button
              onClick={() => setSubTab('ai-factory')}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                subTab === 'ai-factory'
                  ? 'bg-white text-[#1E3A5F]'
                  : 'text-[#525866] hover:text-[#1E2430]'
              }`}
            >
              <Sparkles className="h-4 w-4 text-[#9E7B2F]" />
              AI Soru Fabrikası
            </button>
            <button
              onClick={() => setSubTab('mock-exam')}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                subTab === 'mock-exam'
                  ? 'bg-white text-[#1E3A5F]'
                  : 'text-[#525866] hover:text-[#1E2430]'
              }`}
            >
              <Award className="h-4 w-4" />
              EKYS Deneme
            </button>
          </div>
          <span className="text-xs font-medium text-[#686C74] tabular-nums">
            Banka: <strong className="text-[#1E3A5F]">{allQuestions.length}</strong>{' '}
            özgün ÖSYM sorusu
          </span>
        </div>

        {savedSnapshot && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E2DA] border-l-4 border-l-[#1E3A5F] bg-[#FCFBF8] px-4 py-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#1E3A5F]">
                Yarım Kalan Testin Var: {savedSnapshot.quiz.title}
              </div>
              <div className="text-[11px] text-[#525866] tabular-nums">
                Soru {savedSnapshot.currentIndex + 1}/{savedSnapshot.quiz.questions.length} •{' '}
                {Object.keys(savedSnapshot.answers).length} yanıtlandı
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.removeItem(ACTIVE_QUIZ_SNAPSHOT_KEY);
                  } catch {
                    // ignore
                  }
                  setSavedSnapshot(null);
                }}
                className="rounded-lg border border-[#E6E2DA] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#525866] hover:bg-[#F8F7F4] cursor-pointer"
              >
                Sil
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveQuiz(savedSnapshot.quiz);
                  setCurrentIndex(
                    Math.min(savedSnapshot.currentIndex, savedSnapshot.quiz.questions.length - 1)
                  );
                  setAnswers(savedSnapshot.answers);
                  setElapsedSeconds(savedSnapshot.elapsedSeconds);
                  setIsFinished(false);
                  setShowDrawToolbar(false);
                  setDrawTool('off');
                  setOutcomes({});
                  recordedExamRef.current = false;
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#162C49] cursor-pointer"
              >
                <Play className="h-3 w-3" />
                Devam Et
              </button>
            </div>
          </div>
        )}

        {/* SUB-TAB A: READY TEST SERIES (Clean 3-Tier Hierarchical Categorization) */}
        {subTab === 'bank' && (() => {
          const subjectTests = allTests.filter((t) => t.ders_id === selectedSubject);
          const standardTests = availableTests.filter((t) => !t.isAiGenerated);
          const aiTests = availableTests.filter((t) => t.isAiGenerated);
          const selectedTestObj = availableTests.find((t) => t.fileKey === selectedTestKey);
          const selectedUnitObj = selectedSubjectObj.units.find((u) => u.id === selectedUnit);

          const unitsWithStats = selectedSubjectObj.units
            .map((u) => {
              const uTests = subjectTests.filter((t) => t.modul_id === u.id && !t.isAiGenerated);
              const uQs = uTests.flatMap((t) => t.sorular);
              const solved = uQs.filter((q) => Boolean(state.attempts[q.id])).length;
              return { unit: u, tests: uTests.length, questions: uQs.length, solved };
            })
            .filter((x) => x.questions > 0);

          const getTestProgress = (t: LoadedTest) => {
            const total = t.sorular.length;
            let solved = 0;
            let correct = 0;
            for (const q of t.sorular) {
              const a = state.attempts[q.id];
              if (a) {
                solved++;
                if (a.lastResult === 'correct') correct++;
              }
            }
            return { total, solved, correct, pct: total > 0 ? Math.round((solved / total) * 100) : 0 };
          };

          return (
            <div className="space-y-5">
              {/* STEP 1: 5 VISUAL SUBJECT CARDS */}
              <div className="rounded-2xl border border-[#E6E2DA] bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#686C74]">
                    1. Ders Alanı Seçimi
                  </span>
                  <span className="text-[11px] font-medium text-[#686C74] tabular-nums">
                    5 Ders • {allTests.length} Test • {allQuestions.length} Soru
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                  {SUBJECTS.map((s) => {
                    const sTests = allTests.filter((t) => t.ders_id === s.id);
                    const sQs = allQuestions.filter((q) => q.ders_id === s.id);
                    const sSolved = sQs.filter((q) => Boolean(state.attempts[q.id])).length;
                    const sPct = sQs.length > 0 ? Math.round((sSolved / sQs.length) * 100) : 0;
                    const active = selectedSubject === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          setSelectedSubject(s.id);
                          setSelectedUnit('all');
                          setSelectedTestKey('all');
                        }}
                        className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                            : 'border-[#E6E2DA] bg-[#FCFBF8] text-[#1E2430] hover:border-[#1E3A5F]/40 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tracking-wide ${
                              active
                                ? 'bg-[#9E7B2F] text-white'
                                : 'bg-[#EEF2F7] text-[#1E3A5F]'
                            }`}
                          >
                            {s.code}
                          </span>
                          <span
                            className={`text-[11px] font-semibold tabular-nums ${
                              active ? 'text-[#F6F1E3]' : 'text-[#686C74]'
                            }`}
                          >
                            %{s.examWeightPercent}
                          </span>
                        </div>
                        <div className="mt-2">
                          <div className="text-xs font-bold leading-snug line-clamp-1">
                            {s.shortName}
                          </div>
                          <div
                            className={`mt-0.5 text-[11px] tabular-nums ${
                              active ? 'text-slate-200' : 'text-[#686C74]'
                            }`}
                          >
                            {sTests.length} test • {sQs.length} soru
                          </div>
                        </div>
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                          <div
                            className={`h-full rounded-full transition-all ${
                              active ? 'bg-[#E2D5B5]' : 'bg-[#1E3A5F]'
                            }`}
                            style={{ width: `${sPct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2 & 3 + STICKY LAUNCHER */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
                {/* LEFT 8 COLS: UNIT/LAW CARDS + ORDERED TEST GRID */}
                <div className="lg:col-span-8 space-y-5">
                  {/* MIXED MEVZUAT PACKAGES */}
                  {selectedSubject === 'mevzuat' && (() => {
                    const shuffle = <T,>(arr: T[]): T[] => {
                      const a = [...arr];
                      for (let i = a.length - 1; i > 0; i--) {
                        const j = Math.floor(Math.random() * (i + 1));
                        [a[i], a[j]] = [a[j], a[i]];
                      }
                      return a;
                    };
                    const mevQs = allQuestions.filter((q) => q.ders_id === 'mevzuat' && !q.isAiGenerated);
                    const buildBalanced = (mods: string[] | null, total: number, weakOnly = false) => {
                      let pool = mods ? mevQs.filter((q) => mods.includes(q.modul_id)) : mevQs;
                      if (weakOnly) {
                        const weak = pool.filter((q) => {
                          const a = state.attempts[q.id];
                          return !a || a.lastResult === 'wrong';
                        });
                        if (weak.length >= total) pool = weak;
                      }
                      const groups: Record<string, EnrichedQuestion[]> = {};
                      for (const q of shuffle(pool)) (groups[q.modul_id] ||= []).push(q);
                      const keys = shuffle(Object.keys(groups));
                      const picked: EnrichedQuestion[] = [];
                      let round = 0;
                      while (picked.length < total && keys.some((k) => groups[k].length > round)) {
                        for (const k of keys) {
                          if (picked.length >= total) break;
                          const q = groups[k][round];
                          if (q) picked.push(q);
                        }
                        round++;
                      }
                      return shuffle(picked);
                    };
                    const packs = [
                      { id: 'all20', title: 'Karma Mevzuat 20', desc: '10 kanundan dengeli karışık', mods: null, n: 20, min: 25, tone: 'navy' },
                      { id: 'all40', title: 'Büyük Mevzuat Denemesi', desc: '40 soru • tüm kanunlar • 50 dk', mods: null, n: 40, min: 50, tone: 'navy' },
                      { id: 'personel', title: 'Personel Paketi', desc: '657 • 4483 • 4688 • 3071', mods: ['mev-657', 'mev-4483', 'mev-4688', 'mev-3071'], n: 20, min: 25, tone: 'gold' },
                      { id: 'egitim', title: 'Eğitim Mevzuatı Paketi', desc: '1739 • 222 • 1 Sayılı CBK', mods: ['mev-1739', 'mev-222', 'mev-cbk1'], n: 20, min: 25, tone: 'gold' },
                      { id: 'idare', title: 'Devlet & Mali Yönetim', desc: 'Anayasa • 5018 • 5442', mods: ['mev-anayasa', 'mev-5018', 'mev-5442'], n: 20, min: 25, tone: 'gold' },
                      { id: 'weak', title: 'Eksiklerim Paketi', desc: 'Çözülmemiş + yanlış yaptıklarım', mods: null, n: 20, min: 25, tone: 'rose', weak: true },
                    ];
                    return (
                      <div className="rounded-2xl border border-[#E6E2DA] border-t-2 border-t-[#1E3A5F] bg-white p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
                            Karışık Mevzuat Paketleri
                          </span>
                          <span className="text-[11px] font-medium text-[#686C74]">Her açılışta yeni karışım</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {packs.map((p) => {
                            const toneCls =
                              p.tone === 'navy'
                                ? 'border-[#E6E2DA] hover:border-[#1E3A5F]'
                                : p.tone === 'rose'
                                ? 'border-rose-200 hover:border-rose-500'
                                : 'border-[#E2D5B5] hover:border-[#9E7B2F]';
                            const badgeCls =
                              p.tone === 'navy'
                                ? 'bg-[#1E3A5F] text-white'
                                : p.tone === 'rose'
                                ? 'bg-rose-600 text-white'
                                : 'bg-[#F6F1E3] text-[#7A5C1B] border border-[#E2D5B5]';
                            return (
                              <button
                                key={p.id}
                                onClick={() => {
                                  const qs = buildBalanced(p.mods, p.n, Boolean(p.weak));
                                  if (qs.length === 0) return;
                                  const isExam = p.id === 'all40';
                                  startQuizConfig({
                                    title: `MEV • ${p.title}`,
                                    subtitle: `${p.desc} • ${qs.length} soru`,
                                    dersId: 'mevzuat',
                                    modulId: `mev-paket-${p.id}`,
                                    mode: isExam ? 'exam' : mode,
                                    isReinforcement: Boolean(p.weak),
                                    timeLimitSeconds: isExam ? p.min * 60 : undefined,
                                    questions: qs,
                                  });
                                }}
                                className={`flex flex-col gap-1 rounded-xl border bg-[#FCFBF8] px-3.5 py-2.5 text-left transition cursor-pointer ${toneCls}`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#1E3A5F]">{p.title}</span>
                                  <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${badgeCls}`}>
                                    {p.n} soru
                                  </span>
                                </div>
                                <span className="text-[11px] text-[#686C74]">{p.desc}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* STEP 2: VISUAL UNIT / LAW CARDS */}
                  {unitsWithStats.length > 0 && (
                    <div className="rounded-2xl border border-[#E6E2DA] bg-white p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#686C74] tabular-nums">
                          2. {selectedSubject === 'mevzuat' ? 'Kanun / Mevzuat Seçimi' : 'Konu / Modül Seçimi'} ({unitsWithStats.length})
                        </span>
                        {selectedUnit !== 'all' && (
                          <button
                            onClick={() => {
                              setSelectedUnit('all');
                              setSelectedTestKey('all');
                            }}
                            className="text-[11px] font-bold text-[#1E3A5F] hover:underline cursor-pointer"
                          >
                            Tümünü Göster
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {unitsWithStats.map(({ unit, tests, questions, solved }) => {
                          const active = selectedUnit === unit.id;
                          const pct = questions > 0 ? Math.round((solved / questions) * 100) : 0;
                          return (
                            <button
                              key={unit.id}
                              onClick={() => {
                                setSelectedUnit(active ? 'all' : unit.id);
                                setSelectedTestKey('all');
                              }}
                              className={`flex flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                                active
                                  ? 'border-[#1E3A5F] bg-[#EEF2F7] ring-1 ring-[#1E3A5F]'
                                  : 'border-[#E6E2DA] bg-[#FCFBF8] hover:border-[#1E3A5F]/40 hover:bg-white'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-bold text-[#1E3A5F] leading-snug line-clamp-2">
                                  {unit.title}
                                </span>
                                <span
                                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                    active
                                      ? 'bg-[#1E3A5F] text-white'
                                      : 'bg-white text-[#525866] border border-[#E6E2DA]'
                                  }`}
                                >
                                  {tests} test
                                </span>
                              </div>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E6E2DA]/70">
                                  <div
                                    className="h-full rounded-full bg-[#9E7B2F] transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-[11px] font-medium text-[#686C74] tabular-nums shrink-0">
                                  {questions} soru {solved > 0 ? `• %${pct}` : ''}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 3: CLEAN NUMBERED TEST GRID */}
                  <div className="rounded-2xl border border-[#E6E2DA] bg-white p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#686C74]">
                          3. Test Seçimi
                        </span>
                        <p className="text-xs font-bold text-[#1E3A5F] mt-0.5">
                          {selectedUnitObj ? selectedUnitObj.title : `${selectedSubjectObj.name} — Tüm Konular`}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedTestKey('all')}
                        className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer tabular-nums ${
                          selectedTestKey === 'all'
                            ? 'bg-[#1E3A5F] text-white'
                            : 'bg-[#F2EFE9] text-[#525866] hover:bg-[#E6E2DA]'
                        }`}
                      >
                        Tümünü Karma Çöz ({availableTests.reduce((a, t) => a + t.sorular.length, 0)} soru)
                      </button>
                    </div>

                    {selectedUnit === 'all' && unitsWithStats.length > 1 ? (
                      /* Grouped cleanly by unit when "All" is shown */
                      <div className="space-y-4">
                        {unitsWithStats.map(({ unit }) => {
                          const groupTests = standardTests.filter((t) => t.modul_id === unit.id);
                          if (groupTests.length === 0) return null;
                          return (
                            <div key={unit.id} className="space-y-2">
                              <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-1">
                                <button
                                  onClick={() => {
                                    setSelectedUnit(unit.id);
                                    setSelectedTestKey('all');
                                  }}
                                  className="text-xs font-bold text-[#1E3A5F] hover:underline cursor-pointer text-left"
                                >
                                  {unit.title}
                                </button>
                                <span className="text-[11px] font-medium text-[#686C74] tabular-nums">
                                  {groupTests.length} test
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                                {groupTests.map((t, idx) => {
                                  const active = selectedTestKey === t.fileKey;
                                  const prog = getTestProgress(t);
                                  return (
                                    <button
                                      key={t.fileKey}
                                      onClick={() => setSelectedTestKey(t.fileKey)}
                                      className={`flex flex-col gap-1 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                                        active
                                          ? 'border-[#1E3A5F] bg-[#EEF2F7] ring-1 ring-[#1E3A5F]'
                                          : 'border-[#E6E2DA] bg-white hover:border-[#1E3A5F]/40 hover:bg-[#FCFBF8]'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-xs font-bold text-[#1E3A5F] tabular-nums">
                                          Test {idx + 1}
                                        </span>
                                        <span className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-[11px] font-semibold text-[#525866] tabular-nums">
                                          {t.sorular.length}s
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between text-[11px] text-[#686C74] tabular-nums">
                                        <span className="truncate">{prog.solved > 0 ? `${prog.correct}/${prog.total} doğru` : 'Çözülmedi'}</span>
                                        {prog.solved === prog.total && prog.total > 0 && (
                                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* Single selected unit: ultra-clean numbered test tiles */
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                        {standardTests.map((t, idx) => {
                          const active = selectedTestKey === t.fileKey;
                          const prog = getTestProgress(t);
                          return (
                            <button
                              key={t.fileKey}
                              onClick={() => setSelectedTestKey(t.fileKey)}
                              className={`flex flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                                active
                                  ? 'border-[#1E3A5F] bg-[#EEF2F7] ring-1 ring-[#1E3A5F]'
                                  : 'border-[#E6E2DA] bg-white hover:border-[#1E3A5F]/40 hover:bg-[#FCFBF8]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[#1E3A5F] tabular-nums">
                                  Test {idx + 1}
                                </span>
                                <span className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-[11px] font-semibold text-[#525866] tabular-nums">
                                  {t.sorular.length} soru
                                </span>
                              </div>
                              <div className="h-1 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
                                <div
                                  className="h-full rounded-full bg-emerald-500"
                                  style={{ width: `${prog.pct}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-[#686C74] tabular-nums">
                                <span>{prog.solved > 0 ? `${prog.correct}/${prog.total} doğru` : 'Hazır'}</span>
                                {prog.solved === prog.total && prog.total > 0 && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {aiTests.length > 0 && (
                      <div className="space-y-2 pt-3 border-t border-[#E6E2DA]">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A5C1B] tabular-nums">
                          Yapay Zekâ ile Üretilen Testler ({aiTests.length})
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {aiTests.map((t) => {
                            const active = selectedTestKey === t.fileKey;
                            return (
                              <button
                                key={t.fileKey}
                                onClick={() => setSelectedTestKey(t.fileKey)}
                                className={`flex flex-col gap-0.5 rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                                  active
                                    ? 'border-[#9E7B2F] bg-[#F6F1E3] ring-1 ring-[#9E7B2F]'
                                    : 'border-[#E2D5B5] bg-[#F6F1E3]/40 hover:bg-[#F6F1E3]/80'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#7A5C1B] truncate">
                                    {t.test_adi || t.modul_adi}
                                  </span>
                                  <span className="shrink-0 rounded-md bg-[#E2D5B5]/60 px-1.5 py-0.5 text-[11px] font-semibold text-[#7A5C1B] tabular-nums">
                                    AI • {t.sorular.length}
                                  </span>
                                </div>
                                <span className="text-[11px] text-[#686C74] truncate">
                                  {t.modul_adi}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT COLUMN: Compact Sticky Launch Card (Zero Empty Gap) */}
                <div className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border border-[#E6E2DA] bg-white p-4 sm:p-5 space-y-4">
                  {/* Compact Mode Segmented Control */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#686C74]">
                      Uygulama Modu
                    </div>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F2EFE9] p-1">
                      <button
                        onClick={() => setMode('study')}
                        className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                          mode === 'study'
                            ? 'bg-white text-[#1E3A5F]'
                            : 'text-[#525866] hover:text-[#1E2430]'
                        }`}
                      >
                        Çalışma Modu
                      </button>
                      <button
                        onClick={() => setMode('exam')}
                        className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                          mode === 'exam'
                            ? 'bg-white text-[#1E3A5F]'
                            : 'text-[#525866] hover:text-[#1E2430]'
                        }`}
                      >
                        Sınav Modu
                      </button>
                    </div>
                    <p className="text-[11px] text-[#686C74] leading-relaxed">
                      {mode === 'study'
                        ? 'Her soruda anında doğru/yanlış ve kaynak gerekçeli açıklama açılır.'
                        : 'Süre tutulur; tüm çözümler sınav bitiminde topluca gösterilir.'}
                    </p>
                  </div>

                  {/* Compact Difficulty Dropdown */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#686C74]">
                      <Filter className="h-3 w-3" /> Zorluk Seviyesi
                    </label>
                    <select
                      value={String(difficulty)}
                      onChange={(e) => {
                        const v = e.target.value;
                        setDifficulty(v === 'mixed' ? 'mixed' : (Number(v) as DifficultyFilter));
                      }}
                      className="w-full rounded-xl border border-[#E6E2DA] bg-white px-3 py-2 text-xs font-semibold text-[#1E2430] focus:border-[#1E3A5F] focus:outline-none cursor-pointer"
                    >
                      <option value="mixed">Karışık (ÖSYM %30 / %40 / %30)</option>
                      <option value="1">Seviye 1 — Kavrama</option>
                      <option value="2">Seviye 2 — Öncüllü / Analiz</option>
                      <option value="3">Seviye 3 — Yönetici Senaryosu</option>
                    </select>
                  </div>

                  {/* Selection Summary */}
                  <div className="rounded-xl border border-[#E6E2DA] bg-[#FCFBF8] p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-[#686C74]">
                      <span>Seçili Kapsam</span>
                      <span className="font-bold text-[#1E3A5F] truncate max-w-[170px]">
                        {selectedTestObj
                          ? selectedTestObj.modul_adi
                          : selectedUnitObj
                            ? selectedUnitObj.title
                            : selectedSubjectObj
                              ? selectedSubjectObj.shortName
                              : 'Tüm Dersler'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#E6E2DA] pt-1.5">
                      <span className="text-[#686C74]">Hazırlanan Soru</span>
                      <span className="rounded-md bg-[#EEF2F7] px-2 py-0.5 font-bold text-[#1E3A5F] tabular-nums">
                        {previewQuestions.length} soru
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleStartSelectedTest}
                    disabled={previewQuestions.length === 0}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#162C49] disabled:opacity-45 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {mode === 'exam' ? 'Sınavı Başlat' : 'Çalışmaya Başla'}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* SUB-TAB B: UNLIMITED AI ÖSYM QUESTION FACTORY */}
        {subTab === 'ai-factory' && (
          <div className="rounded-2xl border border-[#E6E2DA] bg-white p-6 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E6E2DA] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F1E3] border border-[#E2D5B5] px-3 py-0.5 text-[11px] font-semibold text-[#7A5C1B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  PDF HAFIZASINDAN CANLI ÖSYM SORU ÜRETİCİ
                </div>
                <h2 className="mt-1.5 font-academic text-2xl font-bold text-[#1E3A5F]">
                  Yapay Zekâ Test Fabrikası
                </h2>
                <p className="text-sm text-[#525866]">
                  İstediğin ders, ünite, kanun veya özel kazanımdan resmî PDF hafızasına
                  %100 sadık, 5 şıklı özgün ÖSYM testini saniyeler içinde üret.
                </p>
              </div>
              {!aiHealth?.aiConfigured && (
                <button
                  onClick={onOpenAiConfig}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
                >
                  <KeyRound className="h-4 w-4 text-[#E2D5B5]" />
                  Gemini API Anahtarı Gir
                </button>
              )}
            </div>

            {aiError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                {aiError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                  1. Ders
                </label>
                <select
                  value={aiSubject}
                  onChange={(e) => {
                    setAiSubject(e.target.value as SubjectId);
                    setAiUnit('all');
                  }}
                  className="w-full rounded-xl border border-[#E6E2DA] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1E2430] focus:border-[#1E3A5F] focus:outline-none"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                  2. Ünite / Kanun / Modül
                </label>
                <select
                  value={aiUnit}
                  onChange={(e) => setAiUnit(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2DA] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1E2430] focus:border-[#1E3A5F] focus:outline-none"
                >
                  <option value="all">Tüm Üniteler (Karma)</option>
                  {aiSubjectObj.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                  3. Özel Konu / Kazanım Odağı (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  value={aiFocus}
                  onChange={(e) => setAiFocus(e.target.value)}
                  placeholder="Örn: 657 DMK disiplin cezaları ve zamanaşımı süreleri, 4483 ön inceleme süresi, Lozan Antlaşması..."
                  className="w-full rounded-xl border border-[#E6E2DA] bg-white px-3.5 py-2.5 text-sm text-[#1E2430] placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                  4. Soru Sayısı
                </label>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((n) => (
                    <button
                      key={n}
                      onClick={() => setAiCount(n)}
                      className={`flex-1 rounded-xl border py-2 text-xs font-semibold cursor-pointer tabular-nums ${
                        aiCount === n
                          ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                          : 'border-[#E6E2DA] bg-white text-[#525866] hover:bg-[#F8F7F4]'
                      }`}
                    >
                      {n} Soru
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                  5. Zorluk & Soru Türü
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={String(aiDiff)}
                    onChange={(e) =>
                      setAiDiff(
                        e.target.value === 'mixed'
                          ? 'mixed'
                          : (Number(e.target.value) as 1 | 2 | 3)
                      )
                    }
                    className="rounded-xl border border-[#E6E2DA] bg-white px-3 py-2 text-xs font-semibold text-[#1E2430]"
                  >
                    <option value="mixed">Karışık (%30/%40/%30)</option>
                    <option value="1">Seviye 1 — Kavrama</option>
                    <option value="2">Seviye 2 — Öncüllü/Analiz</option>
                    <option value="3">Seviye 3 — Yönetici Senaryosu</option>
                  </select>
                  <select
                    value={aiType}
                    onChange={(e) =>
                      setAiType(
                        e.target.value as 'karma' | 'kavram' | 'oncul' | 'senaryo'
                      )
                    }
                    className="rounded-xl border border-[#E6E2DA] bg-white px-3 py-2 text-xs font-semibold text-[#1E2430]"
                  >
                    <option value="karma">Karma Tür</option>
                    <option value="kavram">Kavram Odaklı</option>
                    <option value="oncul">I-II-III Öncüllü</option>
                    <option value="senaryo">Okul Yönetimi Senaryosu</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E2DA] pt-4">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 font-semibold text-[#525866] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiSaveDisk}
                    onChange={(e) => setAiSaveDisk(e.target.checked)}
                    className="rounded border-[#E6E2DA] text-[#1E3A5F]"
                  />
                  Üretilen testi kalıcı soru bankasına da kaydet (`data/ai_tests/`)
                </label>
                <div className="inline-flex rounded-xl bg-[#F2EFE9] p-1 font-semibold">
                  <button
                    onClick={() => setAiMode('study')}
                    className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                      aiMode === 'study' ? 'bg-white text-[#1E3A5F]' : 'text-[#525866]'
                    }`}
                  >
                    Çalışma Modu
                  </button>
                  <button
                    onClick={() => setAiMode('exam')}
                    className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                      aiMode === 'exam' ? 'bg-white text-[#1E3A5F]' : 'text-[#525866]'
                    }`}
                  >
                    Sınav Modu
                  </button>
                </div>
              </div>

              <button
                onClick={handleGenerateAiTest}
                disabled={aiGenerating}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A5F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#162C49] disabled:opacity-50 cursor-pointer tabular-nums"
              >
                {aiGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gemini AI ÖSYM Testini Üretiyor...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 text-[#E2D5B5]" />
                    AI ile {aiCount} Soruluk Test Üret ve Başlat
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* SUB-TAB C: FULL EKYS GENERAL MOCK EXAM */}
        {subTab === 'mock-exam' && (
          <div className="rounded-2xl border border-[#E6E2DA] bg-white p-6 space-y-6">
            <div className="space-y-1.5 border-b border-[#E6E2DA] pb-4">
              <h2 className="font-academic text-2xl font-bold text-[#1E3A5F]">
                2027 MEB-EKYS Deneme Sınavları
              </h2>
              <p className="text-sm text-[#525866] tabular-nums">
                Tüm denemeler 2027 EKYS dağılımına göre üretilir: {EKYS_2027_BLUEPRINT.totalQuestions} soru •{' '}
                {EKYS_2027_BLUEPRINT.durationMinutes} dakika • yanlış doğruyu götürmez. Her dersin
                kotası üniteler arasında dengeli, zorlukta %30 / %40 / %30 olarak ve öncelikle henüz
                çözmediğiniz sorulardan seçilir.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E6E2DA] border-l-4 border-l-[#1E3A5F] bg-white p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-[#EEF2F7] px-3 py-1 text-[11px] font-semibold text-[#1E3A5F] tabular-nums">
                    2027 RESMÎ FORMAT • 150 DAKİKA
                  </span>
                  <h3 className="font-academic text-xl font-bold text-[#1E3A5F]">
                    Tam EKYS Genel Denemesi (80 Soru)
                  </h3>
                  <p className="text-xs leading-relaxed text-[#525866] tabular-nums">
                    24 TYMM • 16 Genel Kültür • 16 Mevzuat • 12 İnkılap • 12 Eğitim Bilimleri.
                    Yanlışlarınız otomatik olarak Hata Defteri&apos;ne aktarılır.
                  </p>
                </div>
                <button
                  onClick={() => handleStartMockExam({ kind: 'full' })}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#162C49] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  80 Soruluk Tam Denemeyi Başlat
                </button>
              </div>

              <div className="rounded-2xl border border-[#E6E2DA] border-l-4 border-l-[#9E7B2F] bg-white p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-[#F6F1E3] border border-[#E2D5B5] px-3 py-1 text-[11px] font-semibold text-[#7A5C1B] tabular-nums">
                    YARIM DENEME • 75 DAKİKA
                  </span>
                  <h3 className="font-academic text-xl font-bold text-[#1E3A5F]">
                    Yarım EKYS Denemesi (40 Soru)
                  </h3>
                  <p className="text-xs leading-relaxed text-[#525866] tabular-nums">
                    Aynı 2027 oranlarıyla: 12 TYMM • 8 Genel Kültür • 8 Mevzuat • 6 İnkılap • 6
                    Eğitim Bilimleri.
                  </p>
                </div>
                <button
                  onClick={() => handleStartMockExam({ kind: 'half' })}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2D5B5] bg-[#F6F1E3] px-5 py-3 text-sm font-semibold text-[#7A5C1B] hover:bg-[#EFE6CE] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  40 Soruluk Yarım Denemeyi Başlat
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6E2DA] bg-[#FCFBF8] p-4 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                2027 Ders Dağılımı • Branş Denemeleri
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5 text-xs">
                {EKYS_2027_BLUEPRINT.distribution.map((d) => {
                  const s = SUBJECT_MAP[d.subjectId];
                  const bankCount = allQuestions.filter((q) => q.ders_id === d.subjectId).length;
                  const minutes = Math.round(
                    (d.questions * EKYS_2027_BLUEPRINT.durationMinutes) /
                      EKYS_2027_BLUEPRINT.totalQuestions
                  );
                  return (
                    <div
                      key={d.subjectId}
                      className="rounded-xl border border-[#E6E2DA] border-l-4 border-l-[#1E3A5F]/70 bg-white p-3 flex flex-col gap-2"
                    >
                      <div>
                        <div className="font-bold text-[#1E3A5F] truncate">{s.shortName}</div>
                        <div className="text-[#525866] mt-0.5 tabular-nums">
                          %{d.percent} • <strong>{d.questions} soru</strong> • {minutes} dk
                        </div>
                        <div className="text-[11px] text-[#686C74] tabular-nums">Bankada {bankCount} soru</div>
                      </div>
                      <button
                        onClick={() =>
                          handleStartMockExam({ kind: 'subject', subjectId: d.subjectId })
                        }
                        className="mt-auto inline-flex items-center justify-center gap-1 rounded-lg border border-[#E6E2DA] px-2 py-1.5 text-[11px] font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] cursor-pointer"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Branş Denemesi
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. SUMMARY / RESULTS VIEW
  // =========================================================================
  if (isFinished) {
    const total = activeQuiz.questions.length;
    let correct = 0;
    let wrong = 0;
    let blank = 0;
    let clearedNow = 0;

    for (const q of activeQuiz.questions) {
      const chosen = answers[q.id];
      if (!chosen) blank += 1;
      else if (chosen === q.dogru_cevap) correct += 1;
      else wrong += 1;
      if (outcomes[q.id]?.clearedFromPool) clearedNow += 1;
    }

    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const hitTarget = accuracy >= 85;
    const ekysScore = computeEkysScore(correct, total);
    const passedEkys = ekysScore >= EKYS_2027_BLUEPRINT.passingScore;

    // Subject breakdown for multi-subject tests / mock exams
    const subjectBreakdown = SUBJECTS.map((s) => {
      const qs = activeQuiz.questions.filter((q) => q.ders_id === s.id);
      if (qs.length === 0) return null;
      let c = 0;
      let w = 0;
      for (const q of qs) {
        const ch = answers[q.id];
        if (!ch) continue;
        if (ch === q.dogru_cevap) c += 1;
        else w += 1;
      }
      return {
        subj: s,
        total: qs.length,
        correct: c,
        wrong: w,
        acc: Math.round((c / qs.length) * 100),
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);

    const filteredReviewItems = activeQuiz.questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const chosen = answers[q.id];
        if (reviewFilter === 'wrong') return Boolean(chosen) && chosen !== q.dogru_cevap;
        if (reviewFilter === 'blank') return !chosen;
        return true;
      });

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#E6E2DA] bg-white p-6 space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#E6E2DA] pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2F7] px-3 py-1 text-xs font-semibold text-[#1E3A5F]">
                {activeQuiz.isMockExam
                  ? 'EKYS Genel Deneme'
                  : activeQuiz.isReinforcement
                    ? 'Pekiştirme Oturumu'
                    : activeQuiz.title}{' '}
                • {activeQuiz.mode === 'exam' ? 'Sınav Modu' : 'Çalışma Modu'}
              </span>
              <h1 className="mt-2 font-academic text-2xl font-bold text-[#1E3A5F]">
                Oturum Değerlendirme Raporu
              </h1>
              <p className="text-sm text-[#525866]">{activeQuiz.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {wrong > 0 && (
                <button
                  onClick={() => {
                    const wrongQs = activeQuiz.questions.filter(
                      (q) => answers[q.id] && answers[q.id] !== q.dogru_cevap
                    );
                    if (wrongQs.length === 0) return;
                    startQuizConfig({
                      title: `${activeQuiz.title} — Yanlışlarım`,
                      subtitle: `${wrongQs.length} yanlış soru üzerinden hızlı pekiştirme`,
                      dersId: activeQuiz.dersId,
                      modulId: activeQuiz.modulId,
                      mode: 'study',
                      isReinforcement: true,
                      questions: wrongQs,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 cursor-pointer tabular-nums"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Yanlışlarımdan Tekrar ({wrong})
                </button>
              )}
              <button
                onClick={handleRunQualityAudit}
                disabled={auditing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E2DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#525866] hover:bg-[#F8F7F4] disabled:opacity-60 cursor-pointer"
              >
                {auditing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#9E7B2F]" />
                )}
                AI Denetle
              </button>
              <button
                onClick={() => startQuizConfig(activeQuiz)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E2DA] px-4 py-2 text-xs font-semibold text-[#1E2430] hover:bg-[#F8F7F4] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Tekrar Çöz
              </button>
              <button
                onClick={() => setActiveQuiz(null)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
              >
                Test Merkezine Dön
              </button>
            </div>
          </div>

          {auditError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
              {auditError}
            </div>
          )}

          {auditReport && (
            <div className="rounded-xl border border-[#E2D5B5] bg-[#F6F1E3]/60 p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-[#1E3A5F]">
                  <Sparkles className="h-4 w-4 text-[#9E7B2F]" />
                  AI ÖSYM Kalite Kontrol Raporu
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="rounded-full bg-[#1E3A5F] px-2.5 py-0.5 font-bold text-[#F6F1E3]">
                    {auditReport.overallScore}/100
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                    ✓ {auditReport.passedCount}
                  </span>
                  {auditReport.warnCount > 0 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                      ! {auditReport.warnCount}
                    </span>
                  )}
                  {auditReport.failCount > 0 && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">
                      × {auditReport.failCount}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[#1E2430] leading-relaxed">{auditReport.summary}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5 tabular-nums">
            <div className="rounded-xl border border-[#E6E2DA] bg-[#FCFBF8] p-4 text-center">
              <div className="text-xs font-semibold text-[#686C74]">Başarı</div>
              <div
                className={`mt-1 text-2xl font-bold ${
                  hitTarget ? 'text-emerald-700' : 'text-[#1E3A5F]'
                }`}
              >
                %{accuracy}
              </div>
              <div className="text-[11px] text-[#686C74]">
                {hitTarget ? '✓ %85 Hedef Geçildi' : 'Hedef: %85'}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-center">
              <div className="text-xs font-semibold text-emerald-700">Doğru</div>
              <div className="mt-1 text-2xl font-bold text-emerald-800">{correct}</div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 text-center">
              <div className="text-xs font-semibold text-rose-700">Yanlış</div>
              <div className="mt-1 text-2xl font-bold text-rose-800">{wrong}</div>
            </div>
            <div className="rounded-xl border border-[#E6E2DA] bg-white p-4 text-center">
              <div className="text-xs font-semibold text-[#686C74]">Boş</div>
              <div className="mt-1 text-2xl font-bold text-[#1E2430]">{blank}</div>
            </div>
            <div className="rounded-xl border border-[#E6E2DA] bg-white p-4 text-center col-span-2 sm:col-span-1">
              <div className="text-xs font-semibold text-[#686C74]">Süre</div>
              <div className="mt-1 text-2xl font-bold text-[#1E3A5F]">
                {formatClock(elapsedSeconds)}
              </div>
            </div>
          </div>

          {activeQuiz.isMockExam && (
            <div
              className={`flex flex-col gap-1 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between tabular-nums ${
                passedEkys
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B]'
              }`}
            >
              <div className="text-sm font-bold">
                Tahmini EKYS Puanı: {ekysScore} / 100
              </div>
              <div className="text-xs">
                {passedEkys
                  ? `✓ ${EKYS_2027_BLUEPRINT.passingScore} puan barajı geçildi`
                  : `${EKYS_2027_BLUEPRINT.passingScore} puan barajı için ${Math.max(
                      0,
                      Math.ceil((EKYS_2027_BLUEPRINT.passingScore / 100) * total) - correct
                    )} doğru daha gerekli`}{' '}
                • Yanlışlar doğruları götürmez
              </div>
            </div>
          )}

          {subjectBreakdown.length > 1 && (
            <div className="rounded-xl border border-[#E6E2DA] bg-[#FCFBF8] p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
                Ders Bazlı Performans Karnesi
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {subjectBreakdown.map((item) => (
                  <div
                    key={item.subj.id}
                    className="rounded-xl border border-[#E6E2DA] bg-white p-3 text-xs tabular-nums"
                  >
                    <div className="font-bold text-[#1E3A5F] truncate">
                      {item.subj.shortName}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-[#525866]">
                        {item.correct}/{item.total} D
                      </span>
                      <span
                        className={`font-bold ${
                          item.acc >= 85 ? 'text-emerald-700' : 'text-[#7A5C1B]'
                        }`}
                      >
                        %{item.acc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {clearedNow > 0 && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <div className="flex items-center gap-2 font-semibold tabular-nums">
                <Sparkles className="h-4 w-4 text-emerald-700" />
                Tebrikler! {clearedNow} soru 2/2 seri ile Pekiştirme Havuzu&apos;ndan
                temizlendi.
              </div>
              <button
                onClick={onGoToErrorPool}
                className="text-xs font-bold underline cursor-pointer"
              >
                Havuzu Gör
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-academic text-xl font-bold text-[#1E3A5F]">
              Soru Bazlı Çözüm İncelemesi
            </h2>
            <div className="inline-flex rounded-xl bg-[#F2EFE9] p-1 gap-1 text-xs font-semibold tabular-nums self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                  reviewFilter === 'wrong'
                    ? 'bg-white text-[#1E3A5F]'
                    : 'text-[#525866] hover:text-[#1E2430]'
                }`}
              >
                Yanlışlar ({wrong})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('blank')}
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                  reviewFilter === 'blank'
                    ? 'bg-white text-[#1E3A5F]'
                    : 'text-[#525866] hover:text-[#1E2430]'
                }`}
              >
                Boşlar ({blank})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-white text-[#1E3A5F]'
                    : 'text-[#525866] hover:text-[#1E2430]'
                }`}
              >
                Tümü ({total})
              </button>
            </div>
          </div>

          {filteredReviewItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E6E2DA] bg-[#FCFBF8] py-10 px-6 text-center text-sm text-[#686C74]">
              {reviewFilter === 'wrong'
                ? 'Bu oturumda yanlış yanıtladığınız soru bulunmuyor.'
                : reviewFilter === 'blank'
                  ? 'Bu oturumda boş bıraktığınız soru bulunmuyor.'
                  : 'İncelenecek soru bulunmuyor.'}
            </div>
          ) : (
            filteredReviewItems.map(({ q, idx }) => {
              const chosen = answers[q.id];
              const isCorrect = chosen === q.dogru_cevap;
              const isUnsure = Boolean(state.errorPool[q.id]?.reasons.includes('unsure'));

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#E6E2DA] bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1E3A5F] text-xs font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="rounded-md bg-[#EEF2F7] px-2 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                        {SUBJECT_MAP[q.ders_id]?.code}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          DIFFICULTY_META[q.zorluk]?.badge ?? ''
                        }`}
                      >
                        {DIFFICULTY_META[q.zorluk]?.label}
                      </span>
                      {chosen ? (
                        isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" /> Doğru ({chosen})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                            <XCircle className="h-4 w-4" /> Yanlış (Seçiminiz: {chosen} •
                            Doğru: {q.dogru_cevap})
                          </span>
                        )
                      ) : (
                        <span className="text-xs font-semibold text-[#686C74]">
                          Boş Bırakıldı (Doğru: {q.dogru_cevap})
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => onToggleUnsure(q.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        isUnsure
                          ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B]'
                          : 'border-[#E6E2DA] text-[#525866] hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {isUnsure ? 'Tekrar Listesinde' : 'Tekrar Et İşaretle'}
                    </button>
                  </div>

                  <div className="text-sm font-medium text-[#1E2430]">
                    <RichStem text={q.soru_metni} />
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {OPTION_KEYS.map((k) => {
                      const isRight = k === q.dogru_cevap;
                      const isWrongChosen = chosen === k && !isRight;
                      return (
                        <div
                          key={k}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            isRight
                              ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                              : isWrongChosen
                                ? 'border-rose-300 bg-rose-50 font-semibold text-rose-900'
                                : 'border-[#E6E2DA] bg-[#FCFBF8] text-[#525866]'
                          }`}
                        >
                          <span className="font-bold mr-1.5">{k})</span>
                          {q.siklar[k]}
                        </div>
                      );
                    })}
                  </div>

                  <div
                    className={`rounded-xl border border-[#E6E2DA] border-l-4 bg-[#F8F7F3] p-3.5 text-xs leading-relaxed text-[#1E2430] ${
                      !chosen
                        ? 'border-l-[#1E3A5F]'
                        : isCorrect
                          ? 'border-l-emerald-600'
                          : 'border-l-rose-600'
                    }`}
                  >
                    <span className="font-bold text-[#1E3A5F]">Kaynak Gerekçeli Çözüm: </span>
                    {q.aciklama}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. ACTIVE QUIZ RUNNER
  // =========================================================================
  if (!currentQuestion) return null;

  const selectedOpt = answers[currentQuestion.id];
  const isRevealed = activeQuiz.mode === 'study' && Boolean(selectedOpt);
  const isUnsure = Boolean(state.errorPool[currentQuestion.id]?.reasons.includes('unsure'));
  const isFavorite = Boolean(state.favoriteQuestions?.[currentQuestion.id]);
  const poolEntry = state.errorPool[currentQuestion.id];
  const currentOutcome = outcomes[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;
  const remainingSec = activeQuiz.timeLimitSeconds
    ? Math.max(0, activeQuiz.timeLimitSeconds - elapsedSeconds)
    : null;
  const progressPct = Math.round(
    ((currentIndex + 1) / Math.max(1, activeQuiz.questions.length)) * 100
  );

  const currentStrokes = drawingsByQ[currentQuestion.id] ?? [];
  const drawToolbarOpen = showDrawToolbar || drawTool !== 'off';

  return (
    <div
      ref={quizContainerRef}
      className={
        isFullscreenQuiz
          ? 'fixed inset-0 z-50 overflow-y-auto bg-[#F8F7F4] p-3 sm:p-5'
          : ''
      }
    >
      <div
        className={
          isFullscreenQuiz
            ? 'max-w-5xl mx-auto space-y-4'
            : 'max-w-3xl mx-auto space-y-5'
        }
      >
        {/* Minimal Single-Line Top Exam Bar (Seçenek A — Sınav Kağıdı Odak Modu) */}
        <div className="rounded-2xl border border-[#E6E2DA] bg-white overflow-hidden">
          <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Left: Back & Test Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (isFullscreenQuiz) exitFullscreenLandscape();
                  setDrawTool('off');
                  setShowDrawToolbar(false);
                  setActiveQuiz(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] hover:text-[#1E3A5F] transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Testlere Dön</span>
              </button>
              <span className="h-4 w-px bg-[#E6E2DA] shrink-0" />
              <span className="font-academic text-sm font-bold text-[#1A1D21] truncate max-w-[160px] sm:max-w-[240px]">
                {activeQuiz.title}
              </span>
            </div>

            {/* Center: Question Counter & Timer */}
            <div className="flex items-center gap-3.5 shrink-0">
              <span className="text-xs font-semibold text-[#1A1D21] tabular-nums">
                Soru {currentIndex + 1} / {activeQuiz.questions.length}
              </span>
              <span className="h-4 w-px bg-[#E6E2DA]" />
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#9E7B2F]" />
                {remainingSec !== null
                  ? formatClock(remainingSec)
                  : formatClock(elapsedSeconds)}
              </div>
            </div>

            {/* Right: Minimal Utility Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (drawToolbarOpen) {
                    setShowDrawToolbar(false);
                    setDrawTool('off');
                  } else {
                    setShowDrawToolbar(true);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  drawToolbarOpen
                    ? 'border-[#1E3A5F] bg-[#EEF2F7] text-[#1E3A5F] font-semibold'
                    : 'border-[#E6E2DA] bg-white text-[#525866] hover:bg-[#F8F7F4] hover:text-[#1A1D21]'
                }`}
                title="Kalem ve vurgulama araçları (Masaüstünde sağ tık ile hızlı aç/kapa)"
                aria-label="Kalem araç çubuğunu aç/kapat"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Kalem</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite?.(currentQuestion.id)}
                title={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                aria-label={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                aria-pressed={isFavorite}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  isFavorite
                    ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B] font-semibold'
                    : 'border-[#E6E2DA] bg-white text-[#7A5C1B] hover:bg-[#F6F1E3]/60'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${isFavorite ? 'fill-[#9E7B2F] text-[#9E7B2F]' : ''}`}
                />
                <span className="hidden md:inline">Favori</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreenLandscape}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  isFullscreenQuiz
                    ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B] font-semibold'
                    : 'border-[#E6E2DA] bg-white text-[#525866] hover:bg-[#F8F7F4] hover:text-[#1A1D21]'
                }`}
                title={isFullscreenQuiz ? 'Tam Ekrandan Çık' : 'Tam Ekran Yatay Mod'}
              >
                {isFullscreenQuiz ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
                <span className="hidden md:inline">
                  {isFullscreenQuiz ? 'Çık' : 'Tam Ekran'}
                </span>
              </button>
            </div>
          </div>

          <div className="h-0.5 w-full bg-[#F2EFE9]">
            <div
              className="h-full bg-[#1E3A5F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Draw Pen Toolbar — hidden by default, opens via top-bar PenTool button or right-click */}
        {drawToolbarOpen && (
          <QuestionDrawToolbar
            tool={drawTool}
            color={drawColor}
            strokeCount={currentStrokes.length}
            onChangeTool={setDrawTool}
            onChangeColor={setDrawColor}
            onUndo={() =>
              setDrawingsByQ((prev) => ({
                ...prev,
                [currentQuestion.id]: (prev[currentQuestion.id] ?? []).slice(0, -1),
              }))
            }
            onClear={() =>
              setDrawingsByQ((prev) => {
                const next = { ...prev };
                delete next[currentQuestion.id];
                return next;
              })
            }
          />
        )}

        {/* Sınav Kağıdı Kartı — Desktop right-click toggles pen on/off cleanly */}
        <article
          onContextMenu={(e) => {
            e.preventDefault();
            if (drawTool === 'off') {
              setDrawTool('pen');
              setShowDrawToolbar(true);
            } else {
              setDrawTool('off');
            }
          }}
          className="rounded-2xl border border-[#E6E2DA] bg-white p-6 sm:p-8 space-y-6"
        >
          {/* Calm Editorial Meta Row (zero badge clutter) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C1B] tabular-nums">
                {currentIndex + 1}. Soru
              </span>
              {poolEntry && (
                <span className="rounded-full bg-[#F6F1E3] border border-[#E2D5B5] px-2 py-0.5 text-[11px] font-semibold text-[#7A5C1B] tabular-nums">
                  Havuz Serisi {poolEntry.streak}/2
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#686C74]">
              <span>
                {SUBJECT_MAP[currentQuestion.ders_id]?.shortName} •{' '}
                {DIFFICULTY_META[currentQuestion.zorluk]?.label} •{' '}
                {TYPE_LABELS[currentQuestion.tur] ?? currentQuestion.tur}
              </span>
              <ReportQuestionButton
                questionId={currentQuestion.id}
                subjectId={currentQuestion.ders_id}
              />
            </div>
          </div>

          {/* Drawing surface wraps ONLY stem + options, never Next/Prev buttons! */}
          <div className="relative rounded-xl space-y-6">
            <QuestionDrawCanvas
              tool={drawTool}
              color={drawColor}
              strokes={currentStrokes}
              onAddStroke={(stroke) =>
                setDrawingsByQ((prev) => ({
                  ...prev,
                  [currentQuestion.id]: [...(prev[currentQuestion.id] ?? []), stroke],
                }))
              }
            />

            <div className="reading-prose font-academic text-[17px] sm:text-[19px] leading-[1.68] font-medium text-[#1A1D21]">
              <RichStem text={currentQuestion.soru_metni} />
            </div>

            <div
              role="radiogroup"
              aria-label="Soru Seçenekleri"
              className={
                isFullscreenQuiz
                  ? 'grid grid-cols-1 md:grid-cols-2 gap-2.5'
                  : 'flex flex-col gap-2.5'
              }
            >
              {OPTION_KEYS.map((key) => {
                const isSelected = selectedOpt === key;
                const isCorrectOpt = key === currentQuestion.dogru_cevap;
                const isPassiveAfterReveal = isRevealed && !isCorrectOpt && !isSelected;

                let styleClass =
                  'border-[#E6E2DA] bg-white hover:border-[#D5CFC4] hover:bg-[#F8F7F4] text-[#1A1D21]';
                let badgeClass = 'bg-[#F8F7F4] text-[#1A1D21] border-[#E6E2DA]';

                if (isRevealed) {
                  if (isCorrectOpt) {
                    styleClass =
                      'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-medium';
                    badgeClass = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass = 'border-rose-400 bg-rose-50/80 text-rose-950';
                    badgeClass = 'bg-rose-600 text-white border-rose-600';
                  } else {
                    styleClass = 'border-[#E6E2DA] bg-white text-[#525866] opacity-55';
                    badgeClass = 'bg-[#F2EFE9] text-[#686C74] border-[#E6E2DA]';
                  }
                } else if (isSelected) {
                  styleClass =
                    'border-[#1E3A5F] bg-[#EEF2F7] text-[#1E3A5F] font-medium';
                  badgeClass = 'bg-[#1E3A5F] text-white border-[#1E3A5F]';
                }

                return (
                  <button
                    key={key}
                    type="button"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(key)}
                    disabled={isRevealed}
                    className={`flex w-full items-start gap-3.5 rounded-xl border px-4 py-3.5 min-h-[54px] text-left text-sm sm:text-[15px] leading-snug transition active:scale-[0.995] ${styleClass} ${
                      isRevealed ? 'cursor-default' : 'cursor-pointer'
                    } ${isPassiveAfterReveal ? 'opacity-55' : ''}`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${badgeClass}`}
                    >
                      {key}
                    </span>
                    <span className="flex-1 pt-0.5">{currentQuestion.siklar[key]}</span>
                    {isRevealed && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                    )}
                    {isRevealed && isSelected && !isCorrectOpt && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {isRevealed && (
            <div
              className={`rounded-xl border border-[#E6E2DA] border-l-4 bg-[#F8F7F4] p-5 space-y-3 ${
                selectedOpt === currentQuestion.dogru_cevap
                  ? 'border-l-emerald-600'
                  : 'border-l-rose-600'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  {selectedOpt === currentQuestion.dogru_cevap ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                      <span className="text-emerald-900">Doğru Yanıt!</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-rose-700" />
                      <span className="text-rose-900">
                        Yanlış Yanıt — Doğru Cevap: {currentQuestion.dogru_cevap} (Hata
                        Defteri&apos;ne eklendi)
                      </span>
                    </>
                  )}
                </div>

                {currentOutcome?.clearedFromPool && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white tabular-nums">
                    <Sparkles className="h-3.5 w-3.5" />
                    2/2 Seri — Havuzdan Temizlendi!
                  </span>
                )}
                {currentOutcome &&
                  !currentOutcome.clearedFromPool &&
                  currentOutcome.wasInPool &&
                  currentOutcome.newStreak === 1 && (
                    <span className="rounded-full bg-[#F6F1E3] border border-[#E2D5B5] px-3 py-1 text-xs font-semibold text-[#7A5C1B] tabular-nums">
                      Pekiştirme Serisi: 1/2 (1 doğru daha temizler)
                    </span>
                  )}
              </div>

              <p className="reading-prose text-sm leading-relaxed text-[#1A1D21]">
                <strong className="text-[#1E3A5F]">Kaynak Çözümü: </strong>
                {currentQuestion.aciklama}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {currentQuestion.ilgili_kavramlar.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#E6E2DA] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A5F]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="border-t border-[#E6E2DA] pt-2.5 text-[11px] text-[#686C74]">
                <strong className="font-semibold text-[#525866]">Kazanım:</strong>{' '}
                {currentQuestion.kazanim}
              </p>
            </div>
          )}

          {/* Alt Gezinti Düğmeleri */}
          <div className="pt-5 border-t border-[#E6E2DA] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3.5 py-2 text-xs font-medium text-[#1A1D21] hover:bg-[#F8F7F4] disabled:opacity-40 transition cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Önceki Soru
              </button>

              <button
                type="button"
                onClick={() => onToggleUnsure(currentQuestion.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                  isUnsure
                    ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B] font-semibold'
                    : 'border-[#E6E2DA] bg-white text-[#525866] hover:bg-[#F8F7F4] hover:text-[#1A1D21]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isUnsure ? 'fill-[#9E7B2F] text-[#9E7B2F]' : ''}`}
                />
                {isUnsure ? 'İşaretlendi' : 'Tekrar İçin İşaretle'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {currentIndex < activeQuiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(activeQuiz.questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
                >
                  Sonraki Soru
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishQuiz}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E7B2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7A5C1B] transition cursor-pointer"
                >
                  Sonuçları Gör
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const blanks = Math.max(0, activeQuiz.questions.length - answeredCount);
                  const msg =
                    blanks > 0
                      ? `${blanks} boş sorun var. Testi bitirmek istediğine emin misin?`
                      : 'Testi bitirip sonucu görmek istiyor musun?';
                  if (!window.confirm(msg)) return;
                  if (isFullscreenQuiz) exitFullscreenLandscape();
                  setDrawTool('off');
                  setShowDrawToolbar(false);
                  handleFinishQuiz();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-[#F2EFE9] px-3.5 py-2 text-xs font-semibold text-[#1A1D21] hover:bg-[#E6E2DA] transition cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                Testi Bitir
              </button>
            </div>
          </div>
        </article>

        {/* Alt Yatay 1–N Soru Numara Şeridi (Seçenek A) */}
        <nav
          aria-label="Soru Gezintisi"
          className="rounded-2xl border border-[#E6E2DA] bg-white px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-center justify-between sm:justify-start gap-3 shrink-0">
            <span className="text-xs font-medium text-[#686C74] tabular-nums">
              {answeredCount} / {activeQuiz.questions.length} Yanıtlandı
            </span>
            {activeQuiz.questions.length > 20 && (
              <button
                type="button"
                onClick={() => setShowPalette((v) => !v)}
                className="text-[11px] font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
              >
                {showPalette ? 'Tek Satır' : 'Tümünü Gör'}
              </button>
            )}
          </div>

          <div
            className={
              showPalette
                ? 'flex flex-wrap items-center gap-1.5 max-h-40 overflow-y-auto'
                : 'flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5'
            }
          >
            {activeQuiz.questions.map((q, idx) => {
              const ans = answers[q.id];
              const isCur = idx === currentIndex;
              const isUns = Boolean(state.errorPool[q.id]?.reasons.includes('unsure'));
              let pillCls =
                'border-[#E6E2DA] bg-[#F8F7F4] text-[#525866] hover:border-[#D5CFC4]';
              if (isCur) {
                pillCls = 'border-[#1E3A5F] bg-[#1E3A5F] text-white font-bold';
              } else if (isUns && !ans) {
                pillCls = 'border-[#9E7B2F] bg-[#F6F1E3] text-[#7A5C1B] font-semibold';
              } else if (ans) {
                if (activeQuiz.mode === 'study') {
                  pillCls =
                    ans === q.dogru_cevap
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold'
                      : 'border-rose-300 bg-rose-50 text-rose-800 font-semibold';
                } else {
                  pillCls = 'border-[#E6E2DA] bg-[#EEF2F7] text-[#1E3A5F] font-semibold';
                }
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-current={isCur ? 'step' : undefined}
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative h-7 w-7 shrink-0 rounded-full border text-[11px] flex items-center justify-center transition cursor-pointer tabular-nums ${pillCls}`}
                  title={`Soru ${idx + 1}${isUns ? ' (İşaretli)' : ''}`}
                >
                  {idx + 1}
                  {isUns && !isCur && ans && (
                    <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#9E7B2F] border border-white" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
