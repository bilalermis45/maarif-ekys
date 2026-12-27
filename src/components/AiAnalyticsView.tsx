import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  FileBarChart2,
  KeyRound,
  Loader2,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { requestAiAnalysis } from '../api/aiClient';
import { portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import { getTodayKey } from '../state/useStudyStore';
import type {
  AiHealthStatus,
  EnrichedQuestion,
  SavedAiReport,
  StudyState,
  SubjectId,
} from '../types';

interface AiAnalyticsViewProps {
  state: StudyState;
  aiHealth: AiHealthStatus | null;
  allQuestions: EnrichedQuestion[];
  onSaveReport: (report: SavedAiReport) => void;
  onOpenAiConfig: () => void;
  onGenerateRemedialTest: (
    subjectId: SubjectId,
    unitId: string,
    unitTitle: string,
    topicFocus: string
  ) => void;
}

export const AiAnalyticsView: React.FC<AiAnalyticsViewProps> = ({
  state,
  aiHealth,
  allQuestions,
  onSaveReport,
  onOpenAiConfig,
  onGenerateRemedialTest,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('tymm');
  const [loadingType, setLoadingType] = useState<'daily' | 'subject' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeReportId, setActiveReportId] = useState<string | null>(
    state.aiReports[0]?.id ?? null
  );

  // Build comprehensive telemetry payload for Gemini AI
  const telemetry = useMemo(() => {
    const today = getTodayKey();
    const todayLog = state.dailyLog[today] ?? {
      solved: 0,
      correct: 0,
      wrong: 0,
      studySeconds: 0,
    };

    const bySubject = SUBJECTS.map((subj) => {
      const qs = allQuestions.filter((q) => q.ders_id === subj.id);
      let solvedUnique = 0;
      let attempts = 0;
      let correct = 0;
      let wrong = 0;
      let poolCount = 0;

      for (const q of qs) {
        const a = state.attempts[q.id];
        if (a && a.totalAttempts > 0) {
          solvedUnique += 1;
          attempts += a.totalAttempts;
          correct += a.correctCount;
          wrong += a.wrongCount;
        }
        if (state.errorPool[q.id]) poolCount += 1;
      }

      return {
        subjectId: subj.id,
        subjectName: subj.name,
        examWeightPercent: subj.examWeightPercent,
        totalQuestionsInBank: qs.length,
        solvedUnique,
        attempts,
        correct,
        wrong,
        accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
        errorPoolCount: poolCount,
      };
    });

    const byDifficulty = [1, 2, 3].map((lvl) => {
      const qs = allQuestions.filter((q) => q.zorluk === lvl);
      let attempts = 0;
      let correct = 0;
      for (const q of qs) {
        const a = state.attempts[q.id];
        if (a) {
          attempts += a.totalAttempts;
          correct += a.correctCount;
        }
      }
      return {
        level: lvl,
        label:
          lvl === 1 ? 'Temel/Kavrama' : lvl === 2 ? 'Öncüllü/Analiz' : 'Senaryo/Uygulama',
        attempts,
        accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
      };
    });

    const weakKazanimlar: {
      subjectId: string;
      unitId: string;
      kazanim: string;
      wrong: number;
      attempts: number;
      accuracy: number;
    }[] = [];

    const kazMap = new Map<
      string,
      { subjectId: string; unitId: string; kazanim: string; wrong: number; correct: number; attempts: number }
    >();
    for (const q of allQuestions) {
      const a = state.attempts[q.id];
      if (!a || a.totalAttempts === 0) continue;
      const key = `${q.ders_id}::${q.modul_id}::${q.kazanim}`;
      const cur = kazMap.get(key) ?? {
        subjectId: q.ders_id,
        unitId: q.modul_id,
        kazanim: q.kazanim,
        wrong: 0,
        correct: 0,
        attempts: 0,
      };
      cur.wrong += a.wrongCount;
      cur.correct += a.correctCount;
      cur.attempts += a.totalAttempts;
      kazMap.set(key, cur);
    }

    for (const item of kazMap.values()) {
      const acc = Math.round((item.correct / item.attempts) * 100);
      if (acc < 85 || item.wrong > 0) {
        weakKazanimlar.push({
          subjectId: item.subjectId,
          unitId: item.unitId,
          kazanim: item.kazanim,
          wrong: item.wrong,
          attempts: item.attempts,
          accuracy: acc,
        });
      }
    }
    weakKazanimlar.sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong);

    const totalAttempts = bySubject.reduce((acc, s) => acc + s.attempts, 0);
    const totalCorrect = bySubject.reduce((acc, s) => acc + s.correct, 0);

    return {
      todayDate: today,
      today: todayLog,
      overallAccuracy:
        totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
      totalAttempts,
      activeErrorPoolCount: Object.keys(state.errorPool).length,
      clearedErrorPoolCount: state.clearedCount,
      completedLessonsCount: Object.values(state.completedLessons).filter(Boolean).length,
      totalLessonsCount: portalData.lessons.length,
      bySubject,
      byDifficulty,
      topWeakOutcomes: weakKazanimlar.slice(0, 12),
      recentSessions: state.sessions.slice(0, 6).map((s) => ({
        title: s.title,
        accuracy: s.accuracy,
        correct: s.correct,
        total: s.total,
        mode: s.mode,
      })),
    };
  }, [state, allQuestions]);

  const handleRunReport = async (reportType: 'daily' | 'subject') => {
    setError(null);
    if (!aiHealth?.aiConfigured) {
      onOpenAiConfig();
      return;
    }

    setLoadingType(reportType);
    try {
      const targetSubjectName =
        reportType === 'daily'
          ? 'Tüm EKYS Dersleri (Günlük)'
          : SUBJECT_MAP[selectedSubject].name;

      const filteredMetrics =
        reportType === 'daily'
          ? telemetry
          : {
              ...telemetry,
              focusSubject: telemetry.bySubject.find(
                (s) => s.subjectId === selectedSubject
              ),
              focusWeakOutcomes: telemetry.topWeakOutcomes.filter(
                (w) => w.subjectId === selectedSubject
              ),
            };

      const res = await requestAiAnalysis({
        reportType,
        targetSubjectName,
        metrics: filteredMetrics,
      });

      const saved: SavedAiReport = {
        id: `rep-${Date.now()}`,
        reportType,
        targetSubjectName,
        generatedAt: res.generatedAt,
        modelUsed: res.modelUsed,
        report: res.report,
      };
      onSaveReport(saved);
      setActiveReportId(saved.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI analiz raporu oluşturulamadı.');
    } finally {
      setLoadingType(null);
    }
  };

  const activeReport =
    state.aiReports.find((r) => r.id === activeReportId) ?? state.aiReports[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Top Hero */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-[#1E3A5F] to-[#264A76] p-6 text-white">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-[#F3DE9A]">
              <Brain className="h-3.5 w-3.5" />
              CANLI YAPAY ZEKÂ ÖĞRENME ANALİSTİ
            </div>
            <h1 className="font-academic text-2xl font-bold sm:text-3xl">
              Kişisel AI Teşhis, Günlük Rapor ve Çalışma Reçetesi
            </h1>
            <p className="max-w-2xl text-sm text-slate-200">
              Çözdüğün tüm soruları, hata örüntülerini, zorluk dağılımını ve %85 hedefine
              uzaklığını canlı Gemini AI ile analiz edip sana özel günlük ve konu bazlı
              rapor üretir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => handleRunReport('daily')}
              disabled={loadingType !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C9A227] px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-[#D8B238] disabled:opacity-50 cursor-pointer"
            >
              {loadingType === 'daily' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Calendar className="h-4 w-4" />
              )}
              Günlük AI Raporu Oluştur
            </button>
          </div>
        </div>
      </div>

      {/* API Key Alert if missing */}
      {!aiHealth?.aiConfigured && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8D595] bg-[#FBF6E6] px-5 py-4 text-sm">
          <div className="space-y-0.5">
            <div className="font-bold text-[#1E3A5F]">
              Canlı Gemini AI Raporlaması için API Anahtarı Gerekli
            </div>
            <p className="text-xs text-slate-700">
              Google AI Studio&apos;dan ücretsiz alacağınız Gemini API anahtarını yerel
              ayarlara eklediğiniz anda canlı Günlük ve Konu Teşhis Raporları aktif olur.
            </p>
          </div>
          <button
            onClick={onOpenAiConfig}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-bold text-white hover:bg-[#162C49] cursor-pointer"
          >
            <KeyRound className="h-4 w-4 text-[#F3DE9A]" />
            Gemini API Anahtarı Bağla
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          {error}
        </div>
      )}

      {/* Instant Local Diagnostic Strip + Subject Report Launcher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-academic text-lg font-bold text-[#1E3A5F]">
                Anlık Ders & Zorluk Performans Özeti
              </h2>
              <p className="text-xs text-slate-500">
                AI analizine gönderilen canlı verilerin özeti
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-[#C9A227]" />
          </div>

          <div className="space-y-3">
            {telemetry.bySubject.map((s) => (
              <div key={s.subjectId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {s.subjectName}{' '}
                    <span className="text-slate-400 font-normal">
                      (Sınav ağırlığı %{s.examWeightPercent})
                    </span>
                  </span>
                  <span className="font-bold text-[#1E3A5F]">
                    {s.accuracy !== null
                      ? `%${s.accuracy} (${s.solvedUnique}/${s.totalQuestionsInBank})`
                      : `Başlanmadı (0/${s.totalQuestionsInBank})`}
                  </span>
                </div>
                <div className="relative h-2 w-full rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      s.accuracy === null
                        ? 'bg-slate-200'
                        : s.accuracy >= 85
                          ? 'bg-emerald-600'
                          : s.accuracy >= 60
                            ? 'bg-[#C9A227]'
                            : 'bg-rose-600'
                    }`}
                    style={{ width: `${s.accuracy ?? 0}%` }}
                  />
                  <div
                    className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-[#1E3A5F]/50"
                    style={{ left: '85%' }}
                    title="%85 Hedef"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
            {telemetry.byDifficulty.map((d) => (
              <div
                key={d.level}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-center"
              >
                <div className="text-[11px] font-semibold text-slate-500">
                  Seviye {d.level} • {d.label.split('/')[0]}
                </div>
                <div className="mt-1 text-lg font-bold text-[#1E3A5F]">
                  {d.accuracy !== null ? `%${d.accuracy}` : '—'}
                </div>
                <div className="text-[10px] text-slate-500">{d.attempts} çözüm</div>
              </div>
            ))}
          </div>
        </div>

        {/* Subject-specific AI Diagnosis Trigger */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#1E3A5F]">
              <FileBarChart2 className="h-5 w-5 text-[#C9A227]" />
              <h2 className="font-academic text-lg font-bold">
                Ders / Konu Teşhis Raporu
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Belirli bir EKYS dersi seç; yapay zekâ o dersteki eksik kazanımlarını,
              düştüğün çeldirici örüntülerini ve çözmen gereken hedef testleri çıkarsın.
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Analiz Edilecek Ders
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as SubjectId)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (%{s.examWeightPercent})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => handleRunReport('subject')}
            disabled={loadingType !== null}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#162C49] disabled:opacity-50 cursor-pointer"
          >
            {loadingType === 'subject' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#F3DE9A]" />
            )}
            Seçili Ders İçin AI Raporu Üret
          </button>
        </div>
      </div>

      {/* Active AI Report Display + History */}
      {activeReport ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Report */}
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#1E3A5F] px-2.5 py-0.5 text-xs font-bold text-white">
                    {activeReport.reportType === 'daily'
                      ? 'Günlük AI Raporu'
                      : 'Konu / Ders Raporu'}
                  </span>
                  <span className="rounded bg-[#FBF6E6] border border-[#E8D595] px-2.5 py-0.5 text-xs font-semibold text-[#8E6F10]">
                    {activeReport.targetSubjectName}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(activeReport.generatedAt).toLocaleString('tr-TR')}
                  </span>
                </div>
                <h2 className="font-academic text-xl font-bold text-[#1E3A5F]">
                  {activeReport.report.headline}
                </h2>
              </div>

              <div className="rounded-xl border border-[#1E3A5F]/20 bg-[#EEF2F7] px-4 py-2 text-center">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  Hazırlık Skoru
                </div>
                <div className="text-2xl font-bold text-[#1E3A5F]">
                  {activeReport.report.readinessScore}/100
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-800">
              {activeReport.report.executiveSummary}
            </p>

            {/* Strengths & Error Pattern */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> Güçlü Yönlerin
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {(activeReport.report.strengths || []).map((st, idx) => (
                    <li key={idx}>
                      <strong className="text-emerald-900">{st.area}:</strong> {st.detail}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#1E3A5F]/15 bg-[#EEF2F7]/40 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F]">
                  <Target className="h-4 w-4 text-[#C9A227]" /> Hata Örüntüsü Teşhisi
                </div>
                <p className="text-xs leading-relaxed text-slate-700">
                  {activeReport.report.errorPatternAnalysis}
                </p>
              </div>
            </div>

            {/* Critical Gaps with 1-Click AI Remedial Test */}
            {(activeReport.report.criticalGaps || []).length > 0 && (
              <div className="space-y-3">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-800">
                  <AlertTriangle className="h-4 w-4" />
                  Tespit Edilen Eksik Öğrenmeler
                </h3>
                <div className="space-y-2.5">
                  {activeReport.report.criticalGaps.map((gap, idx) => {
                    const validSubj = SUBJECT_MAP[gap.subjectId as SubjectId]
                      ? (gap.subjectId as SubjectId)
                      : 'tymm';
                    return (
                      <div
                        key={idx}
                        className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/30 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-rose-700 px-2 py-0.5 text-[10px] font-bold text-white">
                              {gap.priority || 'Yüksek'} Öncelik
                            </span>
                            <span className="text-sm font-bold text-slate-900">
                              {gap.topic}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700">{gap.diagnosis}</p>
                        </div>
                        <button
                          onClick={() =>
                            onGenerateRemedialTest(
                              validSubj,
                              gap.unitId || 'all',
                              gap.topic,
                              gap.topic
                            )
                          }
                          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#162C49] cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#F3DE9A]" />
                          Özel AI Test Üret
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Actionable Study Prescription */}
            {(activeReport.report.studyPrescription || []).length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#1E3A5F]">
                  Kişiselleştirilmiş Çalışma Reçetesi
                </h3>
                <div className="space-y-2">
                  {activeReport.report.studyPrescription.map((step) => (
                    <div
                      key={step.step}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C9A227] text-xs font-bold text-slate-950">
                        {step.step}
                      </span>
                      <div className="flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {step.title}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                            <Clock className="h-3 w-3" /> ~{step.estimatedMinutes} dk
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">{step.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Coach Note */}
            {activeReport.report.coachNote && (
              <div className="rounded-xl border border-[#E8D595] bg-[#FBF6E6]/70 px-4 py-3 text-xs italic text-slate-800">
                <strong className="not-italic text-[#8E6F10]">EKYS AI Koç Notu: </strong>
                {activeReport.report.coachNote}
              </div>
            )}
          </div>

          {/* Saved Reports History */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-3 h-fit">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Geçmiş AI Raporları ({state.aiReports.length})
            </h3>
            <div className="space-y-2">
              {state.aiReports.map((rep) => {
                const isActive = rep.id === activeReport.id;
                return (
                  <button
                    key={rep.id}
                    onClick={() => setActiveReportId(rep.id)}
                    className={`w-full rounded-lg border p-3 text-left transition cursor-pointer ${
                      isActive
                        ? 'border-[#1E3A5F] bg-[#EEF2F7]'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#1E3A5F]">
                        {rep.reportType === 'daily' ? 'Günlük Rapor' : rep.targetSubjectName}
                      </span>
                      <span className="font-bold text-[#8E6F10]">
                        {rep.report.readinessScore}/100
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700 truncate">
                      {rep.report.headline}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {new Date(rep.generatedAt).toLocaleString('tr-TR')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-12 px-6 text-center space-y-2">
          <Brain className="mx-auto h-10 w-10 text-[#1E3A5F]/60" />
          <h3 className="text-base font-bold text-slate-900">
            Henüz kaydedilmiş bir AI analiz raporu yok
          </h3>
          <p className="mx-auto max-w-md text-xs text-slate-600">
            Yukarıdaki <strong>&ldquo;Günlük AI Raporu Oluştur&rdquo;</strong> veya{' '}
            <strong>&ldquo;Seçili Ders İçin AI Raporu Üret&rdquo;</strong> butonlarına
            tıklayarak ilk kişiselleştirilmiş EKYS teşhis raporunu hemen alabilirsin.
          </p>
        </div>
      )}
    </div>
  );
};
