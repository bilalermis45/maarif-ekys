import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Network,
  Play,
  Scale,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { MODULES, portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import { getPlanDayForDate, STUDY_PLAN_54 } from '../data/studyPlan54';
import { getTodayKey } from '../state/useStudyStore';
import type { EnrichedQuestion, LoadedTest, StudyState, SubjectId } from '../types';
import { ConceptMapsModal } from './ConceptMapsModal';
import { MevzuatQuickRefModal } from './MevzuatQuickRefModal';
import { PdfLibraryModal } from './PdfLibraryModal';
import { QuickReflexModal } from './QuickReflexModal';

interface DashboardViewProps {
  state: StudyState;
  allTests: LoadedTest[];
  allQuestions: EnrichedQuestion[];
  onStartSubjectTest: (subjectId: SubjectId | 'all', modulId?: string) => void;
  onStartWeakDrill: (questions: EnrichedQuestion[], title: string) => void;
  onGoToLessons: () => void;
  onGoToErrorPool: () => void;
  onGoToFlashcards: () => void;
  onGoToAiAnalysis: () => void;
  onGoToMockExam: () => void;
}

const TARGET_PERCENT = 85;

function formatDuration(totalSec: number): string {
  if (totalSec < 60) return `${totalSec} sn`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins < 60) return secs > 0 ? `${mins} dk ${secs} sn` : `${mins} dk`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs} sa ${remMins} dk`;
}

function getLast7Days(): { key: string; label: string }[] {
  const days: { key: string; label: string }[] = [];
  const shortDays = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push({
      key: `${y}-${m}-${day}`,
      label: i === 0 ? 'Bugün' : shortDays[d.getDay()],
    });
  }
  return days;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  allTests,
  allQuestions,
  onStartSubjectTest,
  onStartWeakDrill,
  onGoToLessons,
  onGoToErrorPool,
  onGoToMockExam,
}) => {
  const [showTymmModules, setShowTymmModules] = useState(false);
  const [showQuickRef, setShowQuickRef] = useState(false);
  const [showConceptMaps, setShowConceptMaps] = useState(false);
  const [showPdfLibrary, setShowPdfLibrary] = useState(false);
  const [dailyGoal, setDailyGoal] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('ekys_daily_goal'));
      return saved >= 10 && saved <= 300 ? saved : 40;
    } catch {
      return 40;
    }
  });

  // Compute consecutive study streak (days in a row with >= 1 solved question)
  const streakDays = useMemo(() => {
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if ((state.dailyLog[key]?.solved ?? 0) > 0) streak++;
      else if (i > 0) break;
    }
    return streak;
  }, [state.dailyLog]);

  // Official ÖSYM 2027-MEB-EKYS exam date: 21 Şubat 2027 Pazar
  const daysToExam = useMemo(() => {
    const target = new Date('2027-02-21T10:15:00+03:00').getTime();
    const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }, []);

  const lastSession = state.sessions[0] ?? null;

  const mockExamHistory = useMemo(
    () =>
      state.sessions
        .filter((s) => s.isMockExam)
        .slice(0, 8)
        .reverse(),
    [state.sessions]
  );

  const todayKey = getTodayKey();
  const todayStats = state.dailyLog[todayKey] ?? {
    solved: 0,
    correct: 0,
    wrong: 0,
    studySeconds: 0,
  };
  const dailyPct = Math.min(100, Math.round((todayStats.solved / dailyGoal) * 100));

  const overallStats = useMemo(() => {
    let uniqueSolved = 0;
    let totalCorrect = 0;
    let totalAttempts = 0;

    for (const q of allQuestions) {
      const a = state.attempts[q.id];
      if (a && a.totalAttempts > 0) {
        uniqueSolved += 1;
        totalCorrect += a.correctCount;
        totalAttempts += a.totalAttempts;
      }
    }

    const accuracy =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    return {
      totalQuestions: allQuestions.length,
      uniqueSolved,
      totalAttempts,
      accuracy,
    };
  }, [allQuestions, state.attempts]);

  const subjectMetrics = useMemo(() => {
    return SUBJECTS.map((subj) => {
      const questions = allQuestions.filter((q) => q.ders_id === subj.id);
      const tests = allTests.filter((t) => t.ders_id === subj.id);
      const lessons = portalData.lessons.filter((l) => l.ders_id === subj.id);
      const doneLessons = lessons.filter((l) => state.completedLessons[l.id]).length;

      let solvedUnique = 0;
      let attemptsSum = 0;
      let correctSum = 0;
      let poolCount = 0;

      for (const q of questions) {
        const a = state.attempts[q.id];
        if (a && a.totalAttempts > 0) {
          solvedUnique += 1;
          attemptsSum += a.totalAttempts;
          correctSum += a.correctCount;
        }
        if (state.errorPool[q.id]) poolCount += 1;
      }

      const accuracy =
        attemptsSum > 0 ? Math.round((correctSum / attemptsSum) * 100) : null;

      return {
        subj,
        totalQuestions: questions.length,
        testCount: tests.length,
        lessonCount: lessons.length,
        doneLessons,
        solvedUnique,
        accuracy,
        poolCount,
      };
    });
  }, [allQuestions, allTests, state.attempts, state.errorPool, state.completedLessons]);

  const tymmModuleMetrics = useMemo(() => {
    return MODULES.map((mod) => {
      const questions = allQuestions.filter((q) => q.modul_id === mod.id);
      let solvedUnique = 0;
      let attemptsSum = 0;
      let correctSum = 0;

      for (const q of questions) {
        const a = state.attempts[q.id];
        if (a && a.totalAttempts > 0) {
          solvedUnique += 1;
          attemptsSum += a.totalAttempts;
          correctSum += a.correctCount;
        }
      }

      return {
        mod,
        totalQuestions: questions.length,
        solvedUnique,
        accuracy: attemptsSum > 0 ? Math.round((correctSum / attemptsSum) * 100) : null,
      };
    });
  }, [allQuestions, state.attempts]);

  const weakOutcomes = useMemo(() => {
    const byKazanim = new Map<
      string,
      {
        kazanim: string;
        dersId: SubjectId;
        attempts: number;
        correct: number;
        wrong: number;
        questions: EnrichedQuestion[];
      }
    >();

    for (const q of allQuestions) {
      const a = state.attempts[q.id];
      const inPool = Boolean(state.errorPool[q.id]);
      if (!a && !inPool) continue;

      const key = `${q.ders_id}::${q.kazanim}`;
      const existing = byKazanim.get(key) ?? {
        kazanim: q.kazanim,
        dersId: q.ders_id,
        attempts: 0,
        correct: 0,
        wrong: 0,
        questions: [],
      };
      existing.attempts += a?.totalAttempts ?? 0;
      existing.correct += a?.correctCount ?? 0;
      existing.wrong += a?.wrongCount ?? 0;
      existing.questions.push(q);
      byKazanim.set(key, existing);
    }

    return Array.from(byKazanim.values())
      .map((item) => ({
        ...item,
        accuracy:
          item.attempts > 0 ? Math.round((item.correct / item.attempts) * 100) : 0,
      }))
      .filter((item) => item.accuracy < TARGET_PERCENT || item.wrong > 0)
      .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong)
      .slice(0, 6);
  }, [allQuestions, state.attempts, state.errorPool]);

  const poolCount = Object.keys(state.errorPool).length;
  const completedLessons = Object.values(state.completedLessons).filter(Boolean).length;
  const last7Days = useMemo(() => getLast7Days(), []);
  const maxDaySolved = Math.max(
    5,
    ...last7Days.map((d) => state.dailyLog[d.key]?.solved ?? 0)
  );

  // 2-minute Quick Reflex Modal + 54-Day Study Plan state
  const [showQuickReflex, setShowQuickReflex] = useState(false);
  const todayPlan = useMemo(() => getPlanDayForDate(todayKey), [todayKey]);
  const [planDayNum, setPlanDayNum] = useState<number>(todayPlan.day);
  const activePlan =
    STUDY_PLAN_54.find((d) => d.day === planDayNum) ?? todayPlan;
  const [planDone, setPlanDone] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('ekys_plan_done_v1') || '{}');
    } catch {
      return {};
    }
  });
  const togglePlanTask = (key: string) => {
    setPlanDone((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next[key]) delete next[key];
      try {
        window.localStorage.setItem('ekys_plan_done_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const doneForActiveDay = activePlan.tasks.filter(
    (_, idx) => planDone[`d${activePlan.day}-${idx}`]
  ).length;

  return (
    <div className="space-y-5">
      {/* 1. Üst Kokpit Şeridi */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-academic text-2xl font-bold tracking-tight text-[#1A1D21]">
            Çalışma Paneli
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#686C74] tabular-nums">
            21 Şubat 2027 ÖSYM • Sınava{' '}
            <span className="font-semibold text-[#1E3A5F]">{daysToExam} gün</span>
          </p>
        </div>
        <button
          onClick={onGoToMockExam}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#162C49] cursor-pointer"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Genel Deneme
        </button>
      </header>

      {/* 2. Odak İkilisi */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Sol: Günlük Hedef */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none flex flex-col justify-between gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
              Günlük Hedef
            </span>
            <span className="text-xs font-medium text-[#7A5C1B] tabular-nums">
              {streakDays} gün seri
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-2xl font-bold text-[#1A1D21] tabular-nums">
              {todayStats.solved} / {dailyGoal}{' '}
              <span className="text-xs font-medium text-[#686C74]">soru</span>
            </div>

            <div
              className="inline-flex items-center rounded-lg border border-[#E6E2DA] bg-[#F2EFE9] p-0.5"
              role="group"
              aria-label="Günlük soru hedefi"
            >
              {[20, 40, 60, 80].map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setDailyGoal(g);
                    try {
                      window.localStorage.setItem('ekys_daily_goal', String(g));
                    } catch {
                      // ignore
                    }
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold tabular-nums transition cursor-pointer ${
                    dailyGoal === g
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-[#52555A] hover:text-[#1A1D21]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                dailyPct >= 100 ? 'bg-emerald-700' : 'bg-[#1E3A5F]'
              }`}
              style={{ width: `${dailyPct}%` }}
            />
          </div>

          <div className="text-xs text-[#686C74] tabular-nums">
            <span className="font-medium text-[#1A1D21]">{todayStats.correct}</span> doğru ·{' '}
            <span className="font-medium text-[#1A1D21]">{todayStats.wrong}</span> yanlış ·{' '}
            {formatDuration(todayStats.studySeconds)}
          </div>
        </div>

        {/* Sağ: Kaldığın Yerden Devam */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none flex flex-col justify-between gap-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
            Kaldığın Yerden Devam
          </span>

          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#1A1D21] truncate">
              {lastSession ? lastSession.title : 'TYMM ile Başla'}
            </div>
            <p className="text-xs text-[#686C74] tabular-nums">
              {lastSession
                ? `%${lastSession.accuracy} başarı · ${lastSession.correct}/${lastSession.total} doğru`
                : 'Önerilen ilk ders: Türkiye Yüzyılı Maarif Modeli'}
            </p>
          </div>

          <button
            onClick={() =>
              lastSession && lastSession.dersId !== 'all'
                ? onStartSubjectTest(
                    lastSession.dersId,
                    lastSession.modulId !== 'all' ? lastSession.modulId : undefined
                  )
                : onStartSubjectTest('tymm')
            }
            className="self-start inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] px-3.5 py-2 text-xs font-semibold text-[#1E3A5F] transition hover:border-[#D5CFC4] hover:bg-[#EDF1F6] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {lastSession ? 'Devam Et' : 'Teste Başla'}
          </button>
        </div>
      </section>

      {/* 3. Tek 4'lü İnce Metrik Şeridi */}
      <section className="rounded-2xl border border-[#E6E2DA] bg-white shadow-none overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E2DA]">
          <div className="px-5 py-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
              Genel Başarı
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-xl font-bold text-[#1E3A5F]">
                {overallStats.totalAttempts > 0 ? `%${overallStats.accuracy}` : '—'}
              </span>
              <span className="text-[11px] text-[#686C74]">Hedef %{TARGET_PERCENT}</span>
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
              Çözülen Soru
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-xl font-bold text-[#1A1D21]">
                {overallStats.uniqueSolved.toLocaleString('tr-TR')}
              </span>
              <span className="text-xs text-[#686C74]">
                / {overallStats.totalQuestions.toLocaleString('tr-TR')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToErrorPool}
            className="group px-5 py-4 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
              <span>Hata Havuzu</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#686C74] transition group-hover:translate-x-0.5 group-hover:text-[#1E3A5F]" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-xl font-bold text-[#1A1D21]">{poolCount}</span>
              <span className="text-[11px] text-[#686C74]">
                {state.clearedCount} temiz
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onGoToLessons}
            className="group px-5 py-4 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
              <span>Tamamlanan Konu</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#686C74] transition group-hover:translate-x-0.5 group-hover:text-[#1E3A5F]" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-xl font-bold text-[#1A1D21]">{completedLessons}</span>
              <span className="text-xs text-[#686C74]">
                / {portalData.lessons.length} konu
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 4. 5 Ana Ders — Başarı Isı Haritası */}
      <section className="space-y-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-academic text-lg font-bold text-[#1A1D21]">
              5 Ana EKYS Dersi — Başarı Isı Haritası
            </h2>
            <p className="text-xs text-[#686C74]">
              Dikey pirinç çizgisi <span className="font-semibold text-[#7A5C1B]">%85</span> hedef barını gösterir.
            </p>
          </div>
          <button
            onClick={() => setShowTymmModules((v) => !v)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] transition hover:border-[#D5CFC4] hover:bg-[#EDF1F6] cursor-pointer"
          >
            TYMM 6 Modül Detayı
            {showTymmModules ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          {subjectMetrics.map(
            (
              {
                subj,
                totalQuestions,
                testCount,
                solvedUnique,
                accuracy,
                poolCount: sPool,
              },
              idx
            ) => {
              const colSpanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
              const barColor =
                accuracy === null
                  ? 'bg-[#D5CFC4]'
                  : accuracy >= TARGET_PERCENT
                    ? 'bg-emerald-700'
                    : accuracy >= 60
                      ? 'bg-[#9E7B2F]'
                      : 'bg-rose-700';

              const pctColor =
                accuracy === null
                  ? 'text-[#686C74]'
                  : accuracy >= TARGET_PERCENT
                    ? 'text-emerald-800'
                    : accuracy >= 60
                      ? 'text-[#7A5C1B]'
                      : 'text-rose-700';

              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onStartSubjectTest(subj.id)}
                  className={`group ${colSpanClass} flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E2DA] bg-white p-5 text-left shadow-none transition hover:border-[#D5CFC4] hover:bg-[#FCFBF9] cursor-pointer`}
                >
                  <div className="space-y-3 w-full">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[11px] font-semibold text-[#686C74] tabular-nums">
                        <span className="font-bold text-[#1E3A5F]">{subj.code}</span> · %
                        {subj.examWeightPercent} ({subj.examQuestionTarget} soru)
                      </span>
                      <span className={`text-2xl font-bold leading-none tabular-nums ${pctColor}`}>
                        {accuracy !== null ? `%${accuracy}` : '—'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#1A1D21] leading-snug">
                      {subj.name}
                    </h3>

                    <div className="relative h-1.5 w-full overflow-visible rounded-full bg-[#F2EFE9]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${accuracy ?? 0}%` }}
                      />
                      <div
                        title="%85 Hedef Barı"
                        className="absolute -top-0.5 bottom-[-2px] w-0.5 bg-[#9E7B2F]"
                        style={{ left: `${TARGET_PERCENT}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 w-full pt-1 border-t border-[#F2EFE9]">
                    <span className="text-[11px] text-[#686C74] tabular-nums">
                      {solvedUnique}/{totalQuestions} soru · {testCount} test
                      {sPool > 0 && (
                        <span className="font-semibold text-[#7A5C1B]">
                          {' '}
                          · {sPool} hata
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] transition group-hover:translate-x-0.5">
                      Testler →
                    </span>
                  </div>
                </button>
              );
            }
          )}
        </div>

        {/* TYMM 6 Modül Detayı */}
        {showTymmModules && (
          <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74] tabular-nums">
              MEB Türkiye Yüzyılı Maarif Modeli — 6 Modül Alt Kırılımı (
              {allQuestions.filter((q) => q.ders_id === 'tymm').length} Soru)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tymmModuleMetrics.map(({ mod, totalQuestions, solvedUnique, accuracy }) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onStartSubjectTest('tymm', mod.id)}
                  className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5 text-left transition hover:border-[#D5CFC4] hover:bg-[#EDF1F6]/50 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-bold text-[#1E3A5F]">Modül {mod.no}</span>
                    <span className="font-semibold text-[#1A1D21]">
                      {accuracy !== null ? `%${accuracy}` : '—'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#1A1D21] truncate">
                    {mod.shortTitle}
                  </div>
                  <div className="mt-1 text-[11px] text-[#686C74] tabular-nums">
                    {solvedUnique} / {totalQuestions} soru çözüldü
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4.5. 54 Günlük EKYS Programı — Bugünün Görevi */}
      <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2DA] pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CalendarCheck2 className="h-4 w-4 text-[#1E3A5F] shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                  {activePlan.day === todayPlan.day
                    ? `Bugünün Görevi — Gün ${activePlan.day}/54`
                    : `54 Günlük Plan — Gün ${activePlan.day}/54`}
                </h2>
                <span className="rounded-full bg-[#EDF1F6] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
                  {activePlan.phase}
                </span>
              </div>
              <p className="text-xs text-[#686C74] truncate">
                {activePlan.focus} • Hedef: {activePlan.targetQuestions} soru
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-semibold text-[#52555A] tabular-nums mr-1">
              {doneForActiveDay}/{activePlan.tasks.length}
            </span>
            <button
              type="button"
              disabled={planDayNum <= 1}
              onClick={() => setPlanDayNum((d) => Math.max(1, d - 1))}
              aria-label="Önceki gün"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={planDayNum >= 54}
              onClick={() => setPlanDayNum((d) => Math.min(54, d + 1))}
              aria-label="Sonraki gün"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {activePlan.reminder && (
          <div className="rounded-lg border border-[#E2D5B5] bg-[#F6F1E3] px-3 py-2 text-xs font-medium text-[#7A5C1B]">
            {activePlan.reminder}
          </div>
        )}

        <div className="divide-y divide-[#E6E2DA]">
          {activePlan.tasks.map((task, idx) => {
            const key = `d${activePlan.day}-${idx}`;
            const checked = Boolean(planDone[key]);
            return (
              <button
                key={key}
                type="button"
                onClick={() => togglePlanTask(key)}
                className="flex w-full items-start gap-3 py-2.5 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
              >
                <span
                  className={`mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition ${
                    checked
                      ? 'border-[#1E6B45] bg-[#1E6B45] text-white'
                      : 'border-[#D5CFC4] bg-white'
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
                <span
                  className={`text-xs sm:text-sm leading-snug ${
                    checked ? 'line-through text-[#686C74]' : 'text-[#1A1D21]'
                  }`}
                >
                  {task}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Zayıf Kazanımlar + Son 7 Günlük Tempo + Son Oturumlar */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#E6E2DA]">
            <div>
              <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                Zayıf Kazanımlar (%85 Altı)
              </h2>
              <p className="text-xs text-[#686C74]">
                Eksik öğrenmeler ders ayrımı olmaksızın öncelik sırasına göre listelenir.
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-[#9E7B2F] shrink-0" />
          </div>

          {weakOutcomes.length === 0 ? (
            <div className="py-5 text-center space-y-1.5">
              <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-700/80" />
              <p className="text-xs font-semibold text-[#1A1D21]">
                {overallStats.totalAttempts === 0
                  ? 'Henüz çözülen soru bulunmuyor.'
                  : '%85 altında kalan zayıf kazanım görünmüyor.'}
              </p>
              <p className="text-[11px] text-[#686C74]">
                Test çözdükçe eksik kazanımlar burada otomatik önceliklendirilir.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E2DA]">
              {weakOutcomes.map((item) => (
                <div
                  key={`${item.dersId}-${item.kazanim}`}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5 pr-2">
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="rounded bg-[#EDF1F6] px-1.5 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
                        {SUBJECT_MAP[item.dersId]?.code ?? item.dersId}
                      </span>
                      <span className="text-xs font-semibold text-rose-700">
                        %{item.accuracy} başarı ({item.wrong} yanlış)
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#1A1D21]">{item.kazanim}</p>
                  </div>
                  <button
                    onClick={() =>
                      onStartWeakDrill(
                        item.questions,
                        `Kazanım Çalışması — ${SUBJECT_MAP[item.dersId]?.shortName}`
                      )
                    }
                    className="shrink-0 self-start sm:self-center inline-flex items-center gap-1 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] transition hover:border-[#D5CFC4] hover:bg-[#EDF1F6] cursor-pointer"
                  >
                    Çalış
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E6E2DA]">
              <div>
                <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                  Son 7 Günlük Tempo
                </h2>
                <p className="text-xs text-[#686C74]">Günlük çözülen soru sayısı</p>
              </div>
              <Clock className="h-4 w-4 text-[#1E3A5F]" />
            </div>

            <div className="mt-5 grid grid-cols-7 gap-2 items-end h-28">
              {last7Days.map((day) => {
                const log = state.dailyLog[day.key];
                const solved = log?.solved ?? 0;
                const heightPct =
                  solved > 0
                    ? Math.max(14, Math.round((solved / maxDaySolved) * 100))
                    : 6;
                const isToday = day.key === todayKey;
                return (
                  <div
                    key={day.key}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="text-[11px] font-semibold text-[#52555A] tabular-nums">
                      {solved > 0 ? solved : ''}
                    </span>
                    <div className="w-full flex items-end justify-center h-16">
                      <div
                        className={`w-full max-w-[26px] rounded-t-md transition-all ${
                          solved === 0
                            ? 'bg-[#F2EFE9]'
                            : isToday
                              ? 'bg-[#9E7B2F]'
                              : 'bg-[#1E3A5F]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${day.key}: ${solved} soru`}
                      />
                    </div>
                    <span
                      className={`text-[11px] ${
                        isToday ? 'font-bold text-[#1E3A5F]' : 'text-[#686C74]'
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6E2DA]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74]">
                Son Tamamlanan Oturumlar
              </span>
            </div>
            {state.sessions.length === 0 ? (
              <p className="py-5 text-center text-xs text-[#686C74]">
                Tamamladığınız test ve denemeler burada listelenir.
              </p>
            ) : (
              <div className="divide-y divide-[#E6E2DA]">
                {state.sessions.slice(0, 3).map((sess) => (
                  <div
                    key={sess.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1A1D21] truncate">
                        {sess.title}
                      </p>
                      <p className="text-[11px] text-[#686C74] tabular-nums">
                        {sess.isMockExam
                          ? 'EKYS Deneme'
                          : sess.mode === 'exam'
                            ? 'Sınav Modu'
                            : 'Çalışma Modu'}{' '}
                        · {sess.correct}/{sess.total} doğru
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                        sess.accuracy >= TARGET_PERCENT
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-[#F6F1E3] text-[#7A5C1B] border border-[#E2D5B5]'
                      }`}
                    >
                      %{sess.accuracy}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Alt Bölüm: Başvuru & Araçlar + EKYS Deneme Puan Trendi */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Sol: Başvuru & Araçlar (3 sakin satır) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E6E2DA] bg-white shadow-none overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E6E2DA]">
            <h2 className="font-academic text-base font-bold text-[#1A1D21]">
              Başvuru &amp; Araçlar
            </h2>
          </div>

          <div className="divide-y divide-[#E6E2DA] flex-1">
            <button
              type="button"
              onClick={() => setShowQuickReflex(true)}
              className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Zap className="h-4 w-4 text-[#9E7B2F] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1A1D21]">
                    2 Dakikalık Hızlı Refleks
                  </div>
                  <p className="text-xs text-[#686C74] truncate">
                    Süre, oran, yetki ve kronoloji seri hafıza antrenmanı
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#686C74] transition group-hover:translate-x-0.5 group-hover:text-[#1E3A5F]" />
            </button>

            <button
              type="button"
              onClick={() => setShowQuickRef(true)}
              className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Scale className="h-4 w-4 text-[#7A5C1B] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1A1D21]">
                    Mevzuat Hızlı Referans
                  </div>
                  <p className="text-xs text-[#686C74] truncate">
                    10 kanundaki kritik süre, oran ve yetki tablosu
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#686C74] transition group-hover:translate-x-0.5 group-hover:text-[#1E3A5F]" />
            </button>

            <button
              type="button"
              onClick={() => setShowConceptMaps(true)}
              className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Network className="h-4 w-4 text-[#1E3A5F] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1A1D21]">
                    Kavram Haritaları Özeti
                  </div>
                  <p className="text-xs text-[#686C74] truncate">
                    5 dersin kritik başlıkları, yargı organları ve kuramlar
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#686C74] transition group-hover:translate-x-0.5 group-hover:text-[#1E3A5F]" />
            </button>

            <button
              type="button"
              onClick={() => setShowPdfLibrary(true)}
              className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <BookOpen className="h-4 w-4 text-[#1E3A5F] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1A1D21]">
                    PDF Kitapçıklar
                  </div>
                  <p className="text-xs text-[#686C74] truncate">
                    Çıktı alınabilir konu özeti ve soru kitapçıkları
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#686C74] transition group-hover:translate-x-0.5 group-hover:text-[#1E3A5F]" />
            </button>
          </div>
        </div>

        {/* Sağ: EKYS Deneme Puan Trendi */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E6E2DA] bg-white p-5 shadow-none flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                EKYS Deneme Puan Trendi
              </h2>
              <p className="text-[11px] text-[#686C74]">
                60 puan barajı (kesikli) · %85 hedef (pirinç)
              </p>
            </div>
            <span className="rounded-full bg-[#EDF1F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A5F] tabular-nums">
              {mockExamHistory.length} deneme
            </span>
          </div>

          {mockExamHistory.length === 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-dashed border-[#E6E2DA] bg-[#F8F7F4] px-4 py-5 text-xs text-[#52555A]">
              <span>İlk 2027 EKYS denemenizi çözdüğünüzde puan grafiğiniz burada çizilir.</span>
              <button
                onClick={onGoToMockExam}
                className="self-start sm:self-auto shrink-0 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#162C49] cursor-pointer"
              >
                Deneme Başlat
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 420 120" className="w-full h-28">
                {/* 85% target line */}
                <line
                  x1="32"
                  y1="22"
                  x2="408"
                  y2="22"
                  stroke="#9E7B2F"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x="4" y="26" fontSize="11" fill="#7A5C1B" fontWeight="600">
                  85
                </text>
                {/* 60 passing line */}
                <line
                  x1="32"
                  y1="52"
                  x2="408"
                  y2="52"
                  stroke="#D5CFC4"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x="4" y="56" fontSize="11" fill="#686C74" fontWeight="600">
                  60
                </text>
                {(() => {
                  const pts = mockExamHistory.map((m, i) => {
                    const x =
                      mockExamHistory.length === 1
                        ? 220
                        : 44 + (i / (mockExamHistory.length - 1)) * 352;
                    const score = Math.min(100, Math.max(0, m.accuracy));
                    const y = 104 - (score / 100) * 90;
                    return { x, y, score };
                  });
                  const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
                  return (
                    <>
                      {pts.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#1E3A5F"
                          strokeWidth="2"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          points={poly}
                        />
                      )}
                      {pts.map((p, idx) => (
                        <g key={idx}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="4"
                            fill={
                              p.score >= 85
                                ? '#9E7B2F'
                                : p.score >= 60
                                  ? '#1E3A5F'
                                  : '#BE123C'
                            }
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                          <text
                            x={p.x}
                            y={Math.max(13, p.y - 8)}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="600"
                            fill="#1A1D21"
                          >
                            {p.score}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </div>
      </section>

      <PdfLibraryModal
        open={showPdfLibrary}
        onClose={() => setShowPdfLibrary(false)}
      />

      <QuickReflexModal
        open={showQuickReflex}
        onClose={() => setShowQuickReflex(false)}
      />

      <MevzuatQuickRefModal open={showQuickRef} onClose={() => setShowQuickRef(false)} />
      <ConceptMapsModal open={showConceptMaps} onClose={() => setShowConceptMaps(false)} />
    </div>
  );
};
