import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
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
const RING_CIRCUMFERENCE = 2 * Math.PI * 33; // ~207.35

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

function renderSegmentedHeatbar(accuracy: number | null, segments: number) {
  const filled = accuracy === null ? 0 : Math.round((accuracy / 100) * segments);
  return (
    <div
      className="grid gap-1.5 h-2.5"
      style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: segments }).map((_, i) => {
        let cls = 'bg-[#F2EFE9] border border-[#E6E2DA]';
        if (i < filled) {
          if (accuracy !== null && accuracy >= TARGET_PERCENT) {
            cls = 'bg-[#1E3A5F]';
          } else if (accuracy !== null && accuracy >= 60) {
            cls = i === filled - 1 ? 'bg-[#9E7B2F]' : 'bg-[#1E3A5F]';
          } else {
            cls = 'bg-[#9E7B2F]';
          }
        }
        return <div key={i} className={`rounded-[3px] transition-colors ${cls}`} />;
      })}
    </div>
  );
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
  const [showQuickReflex, setShowQuickReflex] = useState(false);
  const [dailyGoal, setDailyGoal] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('ekys_daily_goal'));
      return saved >= 10 && saved <= 300 ? saved : 40;
    } catch {
      return 40;
    }
  });

  // Consecutive study streak (days in a row with >= 1 solved question)
  const streakDays = useMemo(() => {
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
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
  const remainingToday = Math.max(0, dailyGoal - todayStats.solved);
  const ringOffset = RING_CIRCUMFERENCE * (1 - dailyPct / 100);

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

  // 54-Day Study Plan state
  const todayPlan = useMemo(() => getPlanDayForDate(todayKey), [todayKey]);
  const [planDayNum, setPlanDayNum] = useState<number>(todayPlan.day);
  const activePlan = STUDY_PLAN_54.find((d) => d.day === planDayNum) ?? todayPlan;
  const planProgressPct = Math.min(100, Math.round((todayPlan.day / 54) * 100));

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

  const topThreeSubjects = subjectMetrics.slice(0, 3);
  const bottomTwoSubjects = subjectMetrics.slice(3, 5);

  return (
    <div className="space-y-6">
      {/* ASİMETRİK 8 / 4 MASAÜSTÜ KOMUTA MASASI */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* SOL SÜTUN (8 birim): Konu Hakimiyeti & Deneme Komuta Alanı */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* 1. Üst Başlık ve Birincil Aksiyonlar */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h1 className="font-academic text-2xl font-bold tracking-tight text-[#1A1D21]">
                2027 MEB-EKYS Konu Hakimiyeti
              </h1>
              <p className="text-xs sm:text-sm text-[#686C74]">
                5 resmî sınav alanındaki ilerlemeniz ve son çalışma performansınız
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  lastSession && lastSession.dersId !== 'all'
                    ? onStartSubjectTest(
                        lastSession.dersId,
                        lastSession.modulId !== 'all' ? lastSession.modulId : undefined
                      )
                    : onStartSubjectTest('tymm')
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#1E3A5F] transition hover:border-[#D5CFC4] hover:bg-[#F2EFE9] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {lastSession ? 'Kaldığın Yerden' : 'TYMM Başla'}
              </button>
              <button
                type="button"
                onClick={onGoToMockExam}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#162C49] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                EKYS Genel Deneme (80)
              </button>
            </div>
          </section>

          {/* 2. 5 Resmî EKYS Konusu & Segmentli Isı Çubukları */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-3.5">
              <div className="space-y-0.5">
                <h2 className="font-academic text-base sm:text-lg font-bold text-[#1A1D21]">
                  Sınav Konuları ve Hakimiyet Yoğunluğu
                </h2>
                <div className="flex flex-wrap items-center gap-3.5 pt-0.5 text-[11px] text-[#686C74]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[3px] bg-[#1E3A5F]" />
                    Güçlü (%85+)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[3px] bg-[#9E7B2F]" />
                    Gelişiyor
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[3px] bg-[#F2EFE9] border border-[#E6E2DA]" />
                    Tekrar Gerekli
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowTymmModules((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] transition hover:border-[#D5CFC4] hover:bg-[#EDF1F6] cursor-pointer"
              >
                TYMM 6 Modül
                {showTymmModules ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex flex-col gap-3.5">
              {/* İlk 3 yüksek ağırlıklı ders (tam genişlik + 8 segment) */}
              {topThreeSubjects.map(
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
                  const pctColor =
                    accuracy === null
                      ? 'text-[#686C74]'
                      : accuracy >= TARGET_PERCENT
                        ? 'text-emerald-700'
                        : accuracy >= 60
                          ? 'text-[#1E3A5F]'
                          : 'text-[#7A5C1B]';

                  return (
                    <div
                      key={subj.id}
                      className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-4 flex flex-col gap-2.5 transition hover:border-[#D5CFC4]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h3 className="text-sm sm:text-[15px] font-bold text-[#1A1D21]">
                            {idx + 1}. {subj.name}
                          </h3>
                          <span className="text-xs font-semibold text-[#7A5C1B] tabular-nums">
                            %{subj.examWeightPercent} • {subj.examQuestionTarget} soru
                          </span>
                        </div>
                        <span className={`text-xs sm:text-sm font-bold tabular-nums ${pctColor}`}>
                          {accuracy !== null ? `%${accuracy} Hakimiyet` : 'Başlanmadı'}
                        </span>
                      </div>

                      {renderSegmentedHeatbar(accuracy, 8)}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#686C74]">
                        <span className="tabular-nums">
                          {solvedUnique}/{totalQuestions} soru · {testCount} test
                          {sPool > 0 && (
                            <span className="font-semibold text-rose-700">
                              {' '}
                              · {sPool} hata
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => onStartSubjectTest(subj.id)}
                          className="font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
                        >
                          Konu Testi →
                        </button>
                      </div>
                    </div>
                  );
                }
              )}

              {/* 4. ve 5. ders yan yana 2 sütunlu kompakt kartlar (6 segment) */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {bottomTwoSubjects.map(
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
                    const pctColor =
                      accuracy === null
                        ? 'text-[#686C74]'
                        : accuracy >= TARGET_PERCENT
                          ? 'text-emerald-700'
                          : 'text-[#1E3A5F]';

                    return (
                      <button
                        key={subj.id}
                        type="button"
                        onClick={() => onStartSubjectTest(subj.id)}
                        className="group rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-4 text-left flex flex-col justify-between gap-2.5 transition hover:border-[#D5CFC4] cursor-pointer"
                      >
                        <div className="space-y-2 w-full">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#1A1D21] leading-snug">
                              {idx + 4}. {subj.name}
                            </h3>
                            <span className={`text-sm font-bold shrink-0 tabular-nums ${pctColor}`}>
                              {accuracy !== null ? `%${accuracy}` : '—'}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-[#7A5C1B] tabular-nums">
                            %{subj.examWeightPercent} • {subj.examQuestionTarget} soru
                          </div>
                          {renderSegmentedHeatbar(accuracy, 6)}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#686C74] pt-1">
                          <span className="tabular-nums">
                            {solvedUnique}/{totalQuestions} soru · {testCount} test
                            {sPool > 0 ? ` · ${sPool} hata` : ''}
                          </span>
                          <span className="font-semibold text-[#1E3A5F] group-hover:underline">
                            Testler →
                          </span>
                        </div>
                      </button>
                    );
                  }
                )}
              </div>

              {/* TYMM 6 Modül Alt Kırılımı */}
              {showTymmModules && (
                <div className="rounded-xl border border-[#E6E2DA] bg-white p-4 space-y-3">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#686C74] tabular-nums">
                    MEB Türkiye Yüzyılı Maarif Modeli — 6 Modül Alt Kırılımı (
                    {allQuestions.filter((q) => q.ders_id === 'tymm').length} Soru)
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {tymmModuleMetrics.map(
                      ({ mod, totalQuestions, solvedUnique, accuracy }) => (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => onStartSubjectTest('tymm', mod.id)}
                          className="rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] p-3 text-left transition hover:border-[#D5CFC4] hover:bg-[#EDF1F6]/50 cursor-pointer"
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
                            {solvedUnique} / {totalQuestions} soru
                          </div>
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 3. Genel Başarı & Hata Havuzu Özeti */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E2DA] bg-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs text-[#686C74]">Genel Başarı Durumu</div>
                <div className="font-academic text-lg font-bold text-[#1E3A5F] tabular-nums">
                  Genel Başarı:{' '}
                  {overallStats.totalAttempts > 0 ? `%${overallStats.accuracy}` : '—'}{' '}
                  <span className="text-xs font-sans font-medium text-[#686C74]">
                    (Hedef %{TARGET_PERCENT})
                  </span>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#EDF1F6] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A5F] tabular-nums">
                {overallStats.uniqueSolved.toLocaleString('tr-TR')} /{' '}
                {overallStats.totalQuestions.toLocaleString('tr-TR')}
              </span>
            </div>

            <div className="rounded-2xl border border-[#E6E2DA] bg-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs text-[#686C74]">Yanlış Yapılan Sorular</div>
                <div className="font-academic text-lg font-bold text-rose-700 tabular-nums">
                  Hata Havuzu: {poolCount} Soru
                </div>
              </div>
              <button
                type="button"
                onClick={onGoToErrorPool}
                className="shrink-0 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1D21] transition hover:bg-[#F2EFE9] cursor-pointer"
              >
                Tekrar Çöz
              </button>
            </div>
          </section>

          {/* 4. Zayıf Kazanımlar (%85 Altı) */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5">
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#E6E2DA]">
              <div>
                <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                  Zayıf Kazanımlar (%85 Altı)
                </h2>
                <p className="text-xs text-[#686C74]">
                  Eksik öğrenmeler öncelik sırasına göre listelenir.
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
                      type="button"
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
          </section>

          {/* 5. Son 7 Günlük Tempo + EKYS Deneme Puan Trendi */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Son 7 Günlük Tempo */}
            <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#E6E2DA]">
                  <div>
                    <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                      Son 7 Günlük Tempo
                    </h2>
                    <p className="text-xs text-[#686C74]">Günlük çözülen soru sayısı</p>
                  </div>
                  <Clock className="h-4 w-4 text-[#1E3A5F]" />
                </div>

                <div className="mt-4 grid grid-cols-7 gap-2 items-end h-24">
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
                        className="flex flex-col items-center gap-1 h-full justify-end"
                      >
                        <span className="text-[10px] font-semibold text-[#52555A] tabular-nums">
                          {solved > 0 ? solved : ''}
                        </span>
                        <div className="w-full flex items-end justify-center h-14">
                          <div
                            className={`w-full max-w-[22px] rounded-t-md transition-all ${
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
                          className={`text-[10px] ${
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

              {state.sessions.length > 0 && (
                <div className="pt-3 border-t border-[#E6E2DA] divide-y divide-[#E6E2DA]">
                  {state.sessions.slice(0, 2).map((sess) => (
                    <div
                      key={sess.id}
                      className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0 text-xs"
                    >
                      <span className="font-medium text-[#1A1D21] truncate">
                        {sess.title}
                      </span>
                      <span className="shrink-0 font-semibold text-[#1E3A5F] tabular-nums">
                        %{sess.accuracy}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* EKYS Deneme Puan Trendi */}
            <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2DA]">
                <div>
                  <h2 className="font-academic text-base font-bold text-[#1A1D21]">
                    EKYS Deneme Trendi
                  </h2>
                  <p className="text-[11px] text-[#686C74]">
                    60 barajı · %85 hedef (pirinç)
                  </p>
                </div>
                <span className="rounded-full bg-[#EDF1F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A5F] tabular-nums">
                  {mockExamHistory.length} deneme
                </span>
              </div>

              {mockExamHistory.length === 0 ? (
                <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#E6E2DA] bg-[#F8F7F4] p-4 text-xs text-[#52555A]">
                  <span>
                    İlk 80 soruluk 2027 EKYS denemenizi çözdüğünüzde puan trendiniz burada
                    çizilir.
                  </span>
                  <button
                    type="button"
                    onClick={onGoToMockExam}
                    className="self-start rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#162C49] cursor-pointer"
                  >
                    Deneme Başlat
                  </button>
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <svg viewBox="0 0 420 120" className="w-full h-28">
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
        </div>

        {/* SAĞ SABİT RAY (4 birim): Sınav Takvimi, Günlük Hedef Halkası, 54 Günlük Plan & Hızlı Araçlar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-5">
          {/* 1. Resmî Sınav Takvimi */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A5C1B]">
                Resmî Sınav Takvimi
              </span>
              <Calendar className="h-4 w-4 text-[#7A5C1B]" />
            </div>
            <p className="font-academic text-lg font-bold text-[#1A1D21] tabular-nums leading-snug">
              21 Şubat 2027 MEB-EKYS • {daysToExam} Gün Kaldı
            </p>
            <div className="h-1.5 w-full rounded-full bg-[#F2EFE9] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#9E7B2F] transition-all duration-300"
                style={{ width: `${planProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#686C74] tabular-nums">
              <span>54 Günlük Plan: {todayPlan.day}. gün</span>
              <button
                type="button"
                onClick={onGoToLessons}
                className="font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
              >
                {completedLessons}/{portalData.lessons.length} konu
              </button>
            </div>
          </section>

          {/* 2. Günlük Hedef Halkası & Seri */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke="#F2EFE9"
                    strokeWidth="7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke={dailyPct >= 100 ? '#059669' : '#1E3A5F'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-sm font-bold text-[#1E3A5F] tabular-nums">
                  %{dailyPct}
                </span>
              </div>

              <div className="min-w-0 flex flex-col gap-1">
                <span className="text-sm font-bold text-[#1A1D21] tabular-nums">
                  Günlük Hedef: {todayStats.solved} / {dailyGoal}
                </span>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A5C1B] tabular-nums">
                  <Flame className="h-3.5 w-3.5 fill-[#9E7B2F] text-[#9E7B2F]" />
                  {streakDays} Gün Seri
                </div>
                <span className="text-xs text-[#686C74] tabular-nums">
                  {remainingToday > 0
                    ? `Hedefe ${remainingToday} soru kaldı`
                    : 'Bugünkü hedef tamamlandı!'}{' '}
                  · {formatDuration(todayStats.studySeconds)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E6E2DA]">
              <span className="text-[11px] font-medium text-[#686C74] tabular-nums">
                {todayStats.correct}D · {todayStats.wrong}Y
              </span>
              <div
                className="inline-flex items-center rounded-lg border border-[#E6E2DA] bg-[#F2EFE9] p-0.5"
                role="group"
                aria-label="Günlük soru hedefi"
              >
                {[20, 40, 60, 80].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setDailyGoal(g);
                      try {
                        window.localStorage.setItem('ekys_daily_goal', String(g));
                      } catch {
                        // ignore
                      }
                    }}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums transition cursor-pointer ${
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
          </section>

          {/* 3. Bugünün Görevi (54 Günlük Plan Kontrol Listesi) */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <CalendarCheck2 className="h-4 w-4 text-[#1E3A5F] shrink-0" />
                  <h2 className="text-sm font-bold text-[#1A1D21] truncate">
                    {activePlan.day === todayPlan.day
                      ? `Bugünün Görevi (Gün ${activePlan.day}/54)`
                      : `54 Günlük Plan (Gün ${activePlan.day}/54)`}
                  </h2>
                </div>
                <p className="mt-0.5 text-[11px] text-[#686C74] truncate">
                  {activePlan.focus} · {activePlan.targetQuestions} soru
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] font-semibold text-[#52555A] tabular-nums mr-0.5">
                  {doneForActiveDay}/{activePlan.tasks.length}
                </span>
                <button
                  type="button"
                  disabled={planDayNum <= 1}
                  onClick={() => setPlanDayNum((d) => Math.max(1, d - 1))}
                  aria-label="Önceki gün"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={planDayNum >= 54}
                  onClick={() => setPlanDayNum((d) => Math.min(54, d + 1))}
                  aria-label="Sonraki gün"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {activePlan.reminder && (
              <div className="rounded-lg border border-[#E2D5B5] bg-[#F6F1E3] px-2.5 py-1.5 text-[11px] font-medium text-[#7A5C1B]">
                {activePlan.reminder}
              </div>
            )}

            <div className="flex flex-col gap-2">
              {activePlan.tasks.map((task, idx) => {
                const key = `d${activePlan.day}-${idx}`;
                const checked = Boolean(planDone[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => togglePlanTask(key)}
                    className="flex w-full items-start gap-2.5 rounded-lg p-1.5 -mx-1.5 text-left transition hover:bg-[#F8F7F4] cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                        checked
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-[#D5CFC4] bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`text-xs leading-snug ${
                        checked ? 'line-through text-[#686C74]' : 'text-[#1A1D21] font-medium'
                      }`}
                    >
                      {task}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Hızlı Çalışma Araçları */}
          <section className="rounded-2xl border border-[#E6E2DA] bg-white p-5 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#686C74]">
              Hızlı Çalışma Araçları
            </span>
            <div className="flex flex-col divide-y divide-[#E6E2DA]">
              <button
                type="button"
                onClick={() => setShowQuickRef(true)}
                className="group py-2.5 flex items-center justify-between text-left text-xs sm:text-sm font-medium text-[#1A1D21] hover:text-[#1E3A5F] transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Scale className="h-4 w-4 text-[#1E3A5F]" />
                  Mevzuat Hızlı Referans
                </span>
                <ChevronRight className="h-4 w-4 text-[#686C74] group-hover:translate-x-0.5 transition" />
              </button>

              <button
                type="button"
                onClick={() => setShowQuickReflex(true)}
                className="group py-2.5 flex items-center justify-between text-left text-xs sm:text-sm font-medium text-[#1A1D21] hover:text-[#1E3A5F] transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Zap className="h-4 w-4 text-[#9E7B2F]" />
                  2 Dk Hızlı Refleks
                </span>
                <ChevronRight className="h-4 w-4 text-[#686C74] group-hover:translate-x-0.5 transition" />
              </button>

              <button
                type="button"
                onClick={() => setShowConceptMaps(true)}
                className="group py-2.5 flex items-center justify-between text-left text-xs sm:text-sm font-medium text-[#1A1D21] hover:text-[#1E3A5F] transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Network className="h-4 w-4 text-[#1E3A5F]" />
                  Kavram Haritaları Özeti
                </span>
                <ChevronRight className="h-4 w-4 text-[#686C74] group-hover:translate-x-0.5 transition" />
              </button>

              <button
                type="button"
                onClick={() => setShowPdfLibrary(true)}
                className="group pt-2.5 pb-0.5 flex items-center justify-between text-left text-xs sm:text-sm font-medium text-[#1A1D21] hover:text-[#1E3A5F] transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-[#1E3A5F]" />
                  PDF Kütüphanesi (4 Kitapçık)
                </span>
                <ChevronRight className="h-4 w-4 text-[#686C74] group-hover:translate-x-0.5 transition" />
              </button>
            </div>
          </section>
        </aside>
      </div>

      <PdfLibraryModal open={showPdfLibrary} onClose={() => setShowPdfLibrary(false)} />
      <QuickReflexModal open={showQuickReflex} onClose={() => setShowQuickReflex(false)} />
      <MevzuatQuickRefModal open={showQuickRef} onClose={() => setShowQuickRef(false)} />
      <ConceptMapsModal open={showConceptMaps} onClose={() => setShowConceptMaps(false)} />
    </div>
  );
};
