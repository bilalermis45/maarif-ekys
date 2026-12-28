import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  Network,
  Play,
  Scale,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { MODULES, portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import { getTodayKey } from '../state/useStudyStore';
import type { EnrichedQuestion, LoadedTest, StudyState, SubjectId } from '../types';
import { ConceptMapsModal } from './ConceptMapsModal';
import { MevzuatQuickRefModal } from './MevzuatQuickRefModal';
import { PdfLibraryModal } from './PdfLibraryModal';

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
  onGoToFlashcards,
  onGoToAiAnalysis,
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

  // Estimated 2027 MEB-EKYS countdown (March 14, 2027)
  const daysToExam = useMemo(() => {
    const target = new Date('2027-03-14T10:00:00+03:00').getTime();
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
  const learnedCards = Object.values(state.flashcardStatus).filter(
    (s) => s === 'learned'
  ).length;
  const completedLessons = Object.values(state.completedLessons).filter(Boolean).length;
  const last7Days = useMemo(() => getLast7Days(), []);
  const maxDaySolved = Math.max(
    5,
    ...last7Days.map((d) => state.dailyLog[d.key]?.solved ?? 0)
  );

  return (
    <div className="space-y-8">
      {/* Top Academic Banner */}
      <section className="rounded-xl border border-slate-200 bg-gradient-to-r from-[#1E3A5F] to-[#264A76] px-6 py-6 text-white shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-medium tracking-wide text-[#F3DE9A]">
              <Award className="h-3.5 w-3.5" />
              2027 MEB EKYS • TÜM DERSLER + CANLI GEMİNİ AI PLATFORMU
            </div>
            <h1 className="font-academic text-2xl font-bold tracking-tight sm:text-3xl">
              EKYS Kişisel Çalışma ve Kazanım Isı Haritası
            </h1>
            <p className="max-w-2xl text-sm text-slate-200">
              5 ana EKYS dersinde %85 ustalık hedefini takip et; etkileşimli konu
              şifreleriyle çalış, sınırsız AI ÖSYM testi üret ve canlı yapay zekâ günlük
              raporlarıyla eksiklerini kapat.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={onGoToMockExam}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C9A227] px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-[#D8B238] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              EKYS Genel Deneme
            </button>
            <button
              onClick={onGoToAiAnalysis}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
            >
              <Brain className="h-4 w-4 text-[#F3DE9A]" />
              Canlı AI Rapor Al
            </button>
            <button
              onClick={() => setShowPdfLibrary(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#F3DE9A]/45 bg-[#162C49]/80 px-4 py-2.5 text-sm font-semibold text-[#F3DE9A] transition hover:bg-[#162C49] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              PDF Kütüphanesi (55)
            </button>
          </div>
        </div>
      </section>

      {/* Daily Goal • Streak • Exam Countdown • Quick Resume Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E8D595] bg-[#FBF6E6]/60 p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7D610C]">
              Günlük Hedef &amp; Seri
            </span>
            <span className="rounded-full bg-[#1E3A5F] px-2.5 py-0.5 text-[10px] font-bold text-[#F3DE9A]">
              {streakDays} Gün Seri
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-lg font-extrabold text-[#1E3A5F] tabular-nums">
              {todayStats.solved} / {dailyGoal} <span className="text-xs font-semibold text-slate-500">soru</span>
            </div>
            <div className="flex items-center gap-1 text-[10px]">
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
                  className={`rounded px-1.5 py-0.5 font-bold cursor-pointer ${
                    dailyGoal === g
                      ? 'bg-[#1E3A5F] text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/80 border border-[#E8D595]">
            <div
              className={`h-full rounded-full transition-all ${
                dailyPct >= 100 ? 'bg-emerald-600' : 'bg-[#C9A227]'
              }`}
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2027 MEB-EKYS Geri Sayım
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#1E3A5F] tabular-nums">
              {daysToExam}
            </span>
            <span className="text-xs font-bold text-slate-600">gün kaldı</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Tahmini sınav tarihi: Mart 2027 • 80 Soru / 150 dk
          </p>
        </div>

        <div className="sm:col-span-2 lg:col-span-1 rounded-xl border border-[#1E3A5F]/20 bg-[#EEF2F7]/50 p-4 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A5F]">
            Kaldığın Yerden Devam Et
          </span>
          <div className="text-xs font-semibold text-slate-700 truncate">
            {lastSession
              ? `${lastSession.title} • %${lastSession.accuracy} başarı`
              : 'Henüz oturum yok — ilk testine hemen başla!'}
          </div>
          <button
            onClick={() =>
              lastSession && lastSession.dersId !== 'all'
                ? onStartSubjectTest(lastSession.dersId, lastSession.modulId !== 'all' ? lastSession.modulId : undefined)
                : onStartSubjectTest('tymm')
            }
            className="self-start inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#162C49] cursor-pointer"
          >
            <Play className="h-3 w-3 fill-current" />
            {lastSession ? 'Tekrar Devam Et' : 'TYMM ile Başla'}
          </button>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Genel Başarı</span>
            <Target className="h-4 w-4 text-[#1E3A5F]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1E3A5F]">
              {overallStats.totalAttempts > 0 ? `%${overallStats.accuracy}` : '—'}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Hedef %{TARGET_PERCENT}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {overallStats.uniqueSolved} / {overallStats.totalQuestions} soru
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Bugünkü Çalışma</span>
            <Calendar className="h-4 w-4 text-[#C9A227]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">
              {todayStats.solved}
            </span>
            <span className="text-xs text-slate-500">soru</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {todayStats.correct}D / {todayStats.wrong}Y •{' '}
            {formatDuration(todayStats.studySeconds)}
          </p>
        </div>

        <button
          onClick={onGoToLessons}
          className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#1E3A5F]/40 hover:bg-[#EEF2F7]/40 cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Konu & Şifreler</span>
            <BookOpen className="h-4 w-4 text-[#1E3A5F]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">
              {completedLessons}
            </span>
            <span className="text-xs text-slate-500">
              / {portalData.lessons.length} konu
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Anlamadım AI anlatıcısıyla çalış
          </p>
        </button>

        <button
          onClick={onGoToErrorPool}
          className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#C9A227] hover:bg-[#FBF6E6]/35 cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Hata Havuzu</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{poolCount}</span>
            <span className="text-xs text-slate-500">aktif soru</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {state.clearedCount} soru 2/2 seri ile temiz
          </p>
        </button>

        <button
          onClick={onGoToFlashcards}
          className="col-span-2 lg:col-span-1 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#1E3A5F]/40 hover:bg-[#EEF2F7]/40 cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Kavram Kartları</span>
            <Layers className="h-4 w-4 text-[#1E3A5F]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{learnedCards}</span>
            <span className="text-xs text-slate-500">
              / {portalData.flashcards.length} kart
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">5 ders karşılaştırmalı kart</p>
        </button>
      </section>

      {/* 5 EKYS SUBJECTS HEATMAP */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-academic text-xl font-bold text-[#1E3A5F]">
              5 Ana EKYS Dersi — Başarı Isı Haritası
            </h2>
            <p className="text-sm text-slate-600">
              Altın dikey çizgi <strong>%85 EKYS hedef barını</strong> gösterir.
            </p>
          </div>
          <button
            onClick={() => setShowTymmModules((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#EEF2F7] cursor-pointer"
          >
            TYMM 6 Modül Detayını {showTymmModules ? 'Gizle' : 'Göster'}
            {showTymmModules ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjectMetrics.map(
            ({
              subj,
              totalQuestions,
              testCount,
              lessonCount,
              doneLessons,
              solvedUnique,
              accuracy,
              poolCount: sPool,
            }) => {
              const status =
                accuracy === null
                  ? {
                      label: 'Başlanmadı',
                      badge: 'bg-slate-100 text-slate-600 border-slate-200',
                      bar: 'bg-slate-300',
                      border: 'border-slate-200',
                    }
                  : accuracy >= TARGET_PERCENT
                    ? {
                        label: 'Hedefe Ulaştı',
                        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        bar: 'bg-emerald-600',
                        border: 'border-emerald-200',
                      }
                    : accuracy >= 60
                      ? {
                          label: 'Gelişiyor',
                          badge: 'bg-[#FBF6E6] text-[#8E6F10] border-[#E8D595]',
                          bar: 'bg-[#C9A227]',
                          border: 'border-[#E8D595]',
                        }
                      : {
                          label: 'Pekiştirme Gerekli',
                          badge: 'bg-rose-50 text-rose-800 border-rose-200',
                          bar: 'bg-rose-600',
                          border: 'border-rose-200',
                        };

              return (
                <div
                  key={subj.id}
                  className={`flex flex-col justify-between rounded-xl border ${status.border} bg-white p-5 transition hover:shadow-sm`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex rounded-lg bg-[#1E3A5F] px-2.5 py-1 text-[11px] font-bold text-[#F3DE9A]">
                          {subj.code}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          Sınav %{subj.examWeightPercent} ({subj.examQuestionTarget} soru)
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${status.badge}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {subj.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                        {subj.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-600">Başarı Oranı</span>
                        <span className="font-bold text-[#1E3A5F]">
                          {accuracy !== null ? `%${accuracy}` : 'Henüz yok'}
                        </span>
                      </div>
                      <div className="relative h-2.5 w-full overflow-visible rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${status.bar}`}
                          style={{ width: `${accuracy ?? 0}%` }}
                        />
                        <div
                          title="%85 Hedef Barı"
                          className="absolute -top-1 bottom-[-4px] w-0.5 bg-[#C9A227]"
                          style={{ left: `${TARGET_PERCENT}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          {solvedUnique}/{totalQuestions} soru • {testCount} test •{' '}
                          {doneLessons}/{lessonCount} konu
                        </span>
                        {sPool > 0 && (
                          <span className="font-semibold text-amber-700">
                            {sPool} havuzda
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onStartSubjectTest(subj.id)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#1E3A5F]/20 bg-[#EEF2F7]/60 px-3 py-2 text-xs font-semibold text-[#1E3A5F] transition hover:bg-[#1E3A5F] hover:text-white cursor-pointer"
                  >
                    Ders Testlerini Aç
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            }
          )}

          {/* 6th Card: Live AI Coach Shortcut */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E8D595] bg-[#FBF6E6]/45 p-5">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3A5F] px-3 py-1 text-[11px] font-bold text-[#F3DE9A]">
                <Sparkles className="h-3.5 w-3.5" />
                CANLI AI KOÇLUK & TEST FABRİKASI
              </div>
              <h3 className="font-academic text-lg font-bold text-[#1E3A5F]">
                Sınırsız Konu Testi & Günlük Teşhis
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">
                İstediğin kanundan, tarihten veya TYMM kazanımından anında yeni ÖSYM
                soruları üret; çözdüğün sorulara göre yapay zekâ eksik öğrenme raporunu
                çıkarsın.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={onGoToAiAnalysis}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-2 text-xs font-bold text-white hover:bg-[#162C49] cursor-pointer"
              >
                <Brain className="h-3.5 w-3.5 text-[#F3DE9A]" />
                AI Analiz
              </button>
              <button
                onClick={() => onStartSubjectTest('all')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#C9A227] px-3 py-2 text-xs font-bold text-slate-950 hover:bg-[#D8B238] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Test Üret
              </button>
            </div>
          </div>
        </div>

        {/* Optional expandable TYMM 6 Modules Detail */}
        {showTymmModules && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
              MEB Türkiye Yüzyılı Maarif Modeli — 6 Modül Alt Kırılımı ({allQuestions.filter((q) => q.ders_id === 'tymm').length} Soru)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tymmModuleMetrics.map(({ mod, totalQuestions, solvedUnique, accuracy }) => (
                <button
                  key={mod.id}
                  onClick={() => onStartSubjectTest('tymm', mod.id)}
                  className="rounded-lg border border-slate-200 bg-white p-3.5 text-left hover:border-[#1E3A5F]/40 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1E3A5F]">Modül {mod.no}</span>
                    <span className="font-bold text-slate-700">
                      {accuracy !== null ? `%${accuracy}` : '—'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-900 truncate">
                    {mod.shortTitle}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {solvedUnique} / {totalQuestions} soru çözüldü
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Weak Outcomes & 7-Day Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-academic text-lg font-bold text-[#1E3A5F]">
                Zayıf Kazanımlar (%85 Altı — Tüm Dersler)
              </h2>
              <p className="text-xs text-slate-500">
                Eksik öğrenmeler ders ayrımı olmaksızın öncelik sırasına göre listelenir.
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-[#C9A227] shrink-0" />
          </div>

          {weakOutcomes.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600/80" />
              <p className="text-sm font-semibold text-slate-800">
                {overallStats.totalAttempts === 0
                  ? 'Henüz çözülen soru bulunmuyor.'
                  : 'Harika! %85 altında kalan zayıf kazanım görünmüyor.'}
              </p>
              <p className="text-xs text-slate-500">
                Test çözdükçe eksik kazanımlar burada otomatik olarak önceliklendirilir.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {weakOutcomes.map((item) => (
                <div
                  key={`${item.dersId}-${item.kazanim}`}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#EEF2F7] px-1.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                        {SUBJECT_MAP[item.dersId]?.code ?? item.dersId}
                      </span>
                      <span className="text-xs font-semibold text-rose-700">
                        %{item.accuracy} başarı ({item.wrong} yanlış)
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800">{item.kazanim}</p>
                  </div>
                  <button
                    onClick={() =>
                      onStartWeakDrill(
                        item.questions,
                        `Kazanım Çalışması — ${SUBJECT_MAP[item.dersId]?.shortName}`
                      )
                    }
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:border-[#1E3A5F] hover:bg-[#EEF2F7] cursor-pointer"
                  >
                    Çalış
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-academic text-lg font-bold text-[#1E3A5F]">
                  Son 7 Günlük Tempo
                </h2>
                <p className="text-xs text-slate-500">Günlük çözülen soru sayısı</p>
              </div>
              <Clock className="h-5 w-5 text-[#1E3A5F]" />
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 items-end h-32">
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
                    <span className="text-[11px] font-semibold text-slate-600">
                      {solved > 0 ? solved : ''}
                    </span>
                    <div className="w-full flex items-end justify-center h-20">
                      <div
                        className={`w-full max-w-[28px] rounded-t-md transition-all ${
                          solved === 0
                            ? 'bg-slate-100'
                            : isToday
                              ? 'bg-[#C9A227]'
                              : 'bg-[#1E3A5F]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${day.key}: ${solved} soru`}
                      />
                    </div>
                    <span
                      className={`text-[11px] ${
                        isToday ? 'font-bold text-[#1E3A5F]' : 'text-slate-500'
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Son Tamamlanan Oturumlar
              </span>
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
            </div>
            {state.sessions.length === 0 ? (
              <p className="text-xs text-slate-500">
                Tamamladığınız test, AI oturumu ve EKYS denemeleri burada listelenir.
              </p>
            ) : (
              <div className="space-y-2">
                {state.sessions.slice(0, 3).map((sess) => (
                  <div
                    key={sess.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div className="truncate pr-2">
                      <p className="font-semibold text-slate-800 truncate">
                        {sess.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {sess.isMockExam
                          ? 'EKYS Deneme'
                          : sess.mode === 'exam'
                            ? 'Sınav Modu'
                            : 'Çalışma Modu'}{' '}
                        • {sess.correct}/{sess.total} doğru
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-bold ${
                        sess.accuracy >= TARGET_PERCENT
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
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

      {/* Quick Tools & Mock Exam Score Trend */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 flex flex-col gap-3">
          <button
            onClick={() => setShowConceptMaps(true)}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#1E3A5F]/20 bg-gradient-to-br from-[#EEF2F7] to-white p-4 text-left transition hover:border-[#1E3A5F] hover:shadow-md cursor-pointer"
          >
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3A5F] px-2.5 py-0.5 text-[11px] font-bold text-[#F3DE9A]">
                <Network className="h-3.5 w-3.5" /> KAVRAM HARİTALARI
              </span>
              <h3 className="font-academic text-base font-bold text-[#1E3A5F]">
                Tek Tabloda Özetler (Danıştay, Sayıştay, TYMM…)
              </h3>
              <p className="text-xs text-slate-600">
                5 dersin kritik başlıkları, AYM/Danıştay/Sayıştay/Yargıtay, kronoloji ve kuramlar tek tabloda.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#1E3A5F] transition group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => setShowQuickRef(true)}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E8D595] bg-gradient-to-br from-[#FBF6E6] to-white p-4 text-left transition hover:border-[#C9A227] hover:shadow-md cursor-pointer"
          >
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A227]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#8E6F10]">
                <Scale className="h-3.5 w-3.5" /> HIZLI TEKRAR
              </span>
              <h3 className="font-academic text-base font-bold text-[#1E3A5F]">
                Mevzuat Süre, Oran &amp; Yetki Tablosu
              </h3>
              <p className="text-xs text-slate-600">
                10 kanundaki en kritik gün/ay/yetki bilgileri tek ekranda.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#8E6F10] transition group-hover:translate-x-1" />
          </button>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-academic text-base font-bold text-[#1E3A5F]">
                EKYS Deneme Puan Trendi
              </h3>
              <p className="text-[11px] text-slate-500">
                60 puan barajı (kesikli) • %85 hedef (altın)
              </p>
            </div>
            <span className="rounded-full bg-[#EEF2F7] px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
              {mockExamHistory.length} deneme
            </span>
          </div>

          {mockExamHistory.length === 0 ? (
            <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-xs text-slate-600">
              <span>İlk 2027 EKYS denemenizi çözdüğünüzde puan grafiğiniz burada çizilir.</span>
              <button
                onClick={onGoToMockExam}
                className="shrink-0 ml-3 rounded-lg bg-[#1E3A5F] px-3 py-1.5 font-bold text-white hover:bg-[#162C49] cursor-pointer"
              >
                Deneme Başlat
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 420 120" className="w-full h-28">
                {/* 85% target line */}
                <line x1="28" y1="22" x2="408" y2="22" stroke="#C9A227" strokeWidth="1" strokeDasharray="4 4" />
                <text x="2" y="25" fontSize="9" fill="#8E6F10" fontWeight="700">85</text>
                {/* 60 passing line */}
                <line x1="28" y1="52" x2="408" y2="52" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" />
                <text x="2" y="55" fontSize="9" fill="#64748B" fontWeight="700">60</text>
                {(() => {
                  const pts = mockExamHistory.map((m, i) => {
                    const x =
                      mockExamHistory.length === 1
                        ? 218
                        : 40 + (i / (mockExamHistory.length - 1)) * 356;
                    const score = Math.min(100, Math.max(0, m.accuracy));
                    const y = 104 - (score / 100) * 94;
                    return { x, y, score };
                  });
                  const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
                  return (
                    <>
                      {pts.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#1E3A5F"
                          strokeWidth="2.5"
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
                            r="4.5"
                            fill={p.score >= 85 ? '#C9A227' : p.score >= 60 ? '#1E3A5F' : '#E11D48'}
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                          <text
                            x={p.x}
                            y={Math.max(12, p.y - 8)}
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="700"
                            fill="#1E3A5F"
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

      <MevzuatQuickRefModal open={showQuickRef} onClose={() => setShowQuickRef(false)} />
      <ConceptMapsModal open={showConceptMaps} onClose={() => setShowConceptMaps(false)} />
    </div>
  );
};
