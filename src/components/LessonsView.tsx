import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  HelpCircle,
  KeyRound,
  Lightbulb,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { fetchKbExcerpt, requestAiExplain } from '../api/aiClient';
import { portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import { getConceptMapsForLesson } from '../data/lessonConceptMaps';
import type {
  AiExplainPayload,
  AiHealthStatus,
  InteractiveLesson,
  StudyState,
  SubjectId,
} from '../types';
import { LessonConceptMap } from './LessonConceptMap';
import { RichStem } from './RichStem';

interface LessonsViewProps {
  state: StudyState;
  aiHealth: AiHealthStatus | null;
  onToggleCompleted: (lessonId: string) => void;
  onOpenAiConfig: () => void;
  onLaunchAiQuizForTopic: (subjectId: SubjectId, unitId: string, unitTitle: string, topicFocus: string) => void;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  state,
  aiHealth,
  onToggleCompleted,
  onOpenAiConfig,
  onLaunchAiQuizForTopic,
}) => {
  const [viewMode, setViewMode] = useState<'lessons' | 'codes'>('lessons');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('ekys_last_lesson_id_v1');
      if (saved && portalData.lessons.some((l) => l.id === saved)) return saved;
    } catch {
      // ignore
    }
    return portalData.lessons[0]?.id ?? '';
  });

  // Persist last opened lesson so user resumes where they left off
  useEffect(() => {
    if (!activeLessonId) return;
    try {
      window.localStorage.setItem('ekys_last_lesson_id_v1', activeLessonId);
    } catch {
      // ignore
    }
  }, [activeLessonId]);

  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('ekys_lesson_bookmarks_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [notes, setNotes] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('ekys_lesson_notes_v1') || '{}');
    } catch {
      return {};
    }
  });

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next[id]) delete next[id];
      try {
        window.localStorage.setItem('ekys_lesson_bookmarks_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const updateNote = (id: string, val: string) => {
    setNotes((prev) => {
      const next = { ...prev, [id]: val };
      try {
        window.localStorage.setItem('ekys_lesson_notes_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Mini check state per lesson
  const [miniSelected, setMiniSelected] = useState<Record<string, number>>({});

  // Source excerpt drawer
  const [showExcerpt, setShowExcerpt] = useState(false);
  const [excerptLoading, setExcerptLoading] = useState(false);
  const [excerptData, setExcerptData] = useState<{ text: string; sources: string[] } | null>(
    null
  );

  // "Anlamadım" panel state
  const [showSimplePanel, setShowSimplePanel] = useState(false);
  const [confusionInput, setConfusionInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiExplain, setAiExplain] = useState<{
    lessonId: string;
    modelUsed: string;
    sources: string[];
    data: AiExplainPayload;
  } | null>(null);

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return portalData.lessons.filter((l) => {
      if (selectedSubject !== 'all' && l.ders_id !== selectedSubject) return false;
      if (!q) return true;
      const inlineCodes = l.kilit_maddeler
        .map((m) => `${m.kodlama?.kod ?? ''} ${m.kodlama?.acilim ?? ''}`)
        .join(' ');
      const hay = `${l.baslik} ${l.alt_baslik} ${l.ozet} ${l.hafiza_sifresi.kod} ${l.hafiza_sifresi.acilim} ${inlineCodes}`.toLocaleLowerCase(
        'tr-TR'
      );
      return hay.includes(q);
    });
  }, [selectedSubject, search]);

  const activeLesson: InteractiveLesson | null = useMemo(() => {
    const found = filteredLessons.find((l) => l.id === activeLessonId);
    return found ?? filteredLessons[0] ?? null;
  }, [filteredLessons, activeLessonId]);

  const completedCount = Object.values(state.completedLessons).filter(Boolean).length;

  const handleSelectLesson = (lesson: InteractiveLesson) => {
    setActiveLessonId(lesson.id);
    setMobileListOpen(false);
    setShowSimplePanel(false);
    setShowExcerpt(false);
    setExcerptData(null);
    setAiError(null);
    setConfusionInput('');
  };

  const handleToggleExcerpt = async () => {
    if (!activeLesson) return;
    if (showExcerpt) {
      setShowExcerpt(false);
      return;
    }
    setShowExcerpt(true);
    setExcerptLoading(true);
    try {
      const res = await fetchKbExcerpt(
        activeLesson.ders_id,
        activeLesson.unit_id,
        activeLesson.baslik
      );
      setExcerptData(res);
    } catch {
      setExcerptData({
        text: 'Yerel bilgi tabanı sunucusuna bağlanılamadı. `npm run dev` ile API sunucusunun açık olduğundan emin olun.',
        sources: [],
      });
    } finally {
      setExcerptLoading(false);
    }
  };

  const handleAskNotUnderstood = async (
    mode: 'simple' | 'another_example' | 'deeper_visual' = 'simple'
  ) => {
    if (!activeLesson) return;
    setShowSimplePanel(true);
    setAiError(null);

    if (!aiHealth?.aiConfigured) {
      return;
    }

    setAiLoading(true);
    try {
      const res = await requestAiExplain({
        subjectId: activeLesson.ders_id,
        unitId: activeLesson.unit_id,
        topicTitle: activeLesson.baslik,
        conceptSummary: activeLesson.ozet,
        mode,
        userConfusion: confusionInput.trim(),
      });
      setAiExplain({
        lessonId: activeLesson.id,
        modelUsed: res.modelUsed,
        sources: res.sources,
        data: res.data,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI anlatım alınamadı.');
    } finally {
      setAiLoading(false);
    }
  };

  const activeAiResult =
    activeLesson && aiExplain && aiExplain.lessonId === activeLesson.id
      ? aiExplain
      : null;

  return (
    <div className="space-y-6">
      {/* Top Filter Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-academic text-2xl font-bold text-[#1E3A5F]">
              Etkileşimli Konu Anlatımları ve Hafıza Şifreleri
            </h1>
            <p className="text-sm text-slate-600">
              Her konuda günlük hayattan somut örnek, özel hafıza kodlaması, sınav tuzağı
              ve canlı <strong>&ldquo;Anlamadım&rdquo;</strong> görsel AI anlatıcısı yer
              alır.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs font-bold">
              <button
                onClick={() => setViewMode('lessons')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition cursor-pointer ${
                  viewMode === 'lessons'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-slate-600 hover:text-[#1E3A5F]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Konu Anlatımı
              </button>
              <button
                onClick={() => setViewMode('codes')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition cursor-pointer ${
                  viewMode === 'codes'
                    ? 'bg-[#C9A227] text-slate-950'
                    : 'text-[#8E6F10] hover:bg-[#FBF6E6]'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Kodlamalar (Ders & Konu)
              </button>
            </div>
            <span className="rounded-lg bg-[#EEF2F7] px-3 py-1.5 text-xs font-bold text-[#1E3A5F]">
              {completedCount}/{portalData.lessons.length} Bitti
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 pb-1 sm:flex-wrap sm:pb-0">
            <button
              onClick={() => setSelectedSubject('all')}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 sm:py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedSubject === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tüm Dersler ({portalData.lessons.length})
            </button>
            {SUBJECTS.map((s) => {
              const cnt = portalData.lessons.filter((l) => l.ders_id === s.id).length;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedSubject(s.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 sm:py-1.5 text-xs font-semibold transition cursor-pointer ${
                    selectedSubject === s.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {s.shortName} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Konu veya şifre ara (ör. 657, 5018, TYMM)..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {viewMode === 'codes' ? (
        /* DERS DERS & KONU KONU KODLAMALAR REHBERİ */
        <div className="space-y-6">
          {SUBJECTS.filter(
            (s) => selectedSubject === 'all' || s.id === selectedSubject
          ).map((subj) => {
            const subjLessons = filteredLessons.filter((l) => l.ders_id === subj.id);
            if (subjLessons.length === 0) return null;

            return (
              <section
                key={subj.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-[#1E3A5F] px-5 py-3.5 text-white">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded bg-[#C9A227] px-2 py-0.5 text-[11px] font-bold text-slate-950">
                      {subj.code}
                    </span>
                    <h2 className="font-academic text-base sm:text-lg font-bold">
                      {subj.name} — Hafıza Kodlamaları
                    </h2>
                  </div>
                  <span className="text-xs text-[#F3DE9A] font-semibold">
                    {subjLessons.length} konu
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {subjLessons.map((lesson) => {
                    const inlineCodes = lesson.kilit_maddeler.filter((m) => m.kodlama);
                    return (
                      <div key={lesson.id} className="p-4 sm:p-5 space-y-3">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{lesson.hafiza_sifresi.sembol}</span>
                            <div>
                              <h3 className="text-sm sm:text-base font-bold text-[#1E3A5F]">
                                {lesson.baslik}
                              </h3>
                              <p className="text-xs text-slate-500">{lesson.alt_baslik}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              handleSelectLesson(lesson);
                              setViewMode('lessons');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="shrink-0 self-start sm:self-auto inline-flex items-center gap-1 rounded-lg border border-[#1E3A5F]/25 bg-[#EEF2F7]/60 px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition cursor-pointer"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            Konu Anlatımına Git
                          </button>
                        </div>

                        {/* Ana Konu Şifresi */}
                        <div className="rounded-xl border border-[#E8D595] bg-[#FBF6E6]/70 p-3.5 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#1E3A5F] px-2.5 py-1 text-xs font-bold text-[#F3DE9A]">
                              🔑 {lesson.hafiza_sifresi.kod}
                            </span>
                            <span className="text-[11px] font-semibold text-[#8E6F10]">
                              Ana Konu Kodlaması
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed text-slate-800">
                            {lesson.hafiza_sifresi.acilim}
                          </p>
                        </div>

                        {/* Alt Başlıklara Entegre Kodlamalar */}
                        {inlineCodes.length > 0 && (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {inlineCodes.map((m, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1"
                              >
                                <div className="text-[11px] font-bold text-slate-500">
                                  {m.baslik}
                                </div>
                                <div className="inline-block rounded bg-[#FBF6E6] border border-[#E8D595] px-2 py-0.5 text-xs font-bold text-[#7D610C]">
                                  {m.kodlama!.kod}
                                </div>
                                <p className="text-xs leading-relaxed text-slate-700">
                                  {m.kodlama!.acilim}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <>
          {/* Mobile Collapsible Topic Picker Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileListOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#1E3A5F]/25 bg-[#EEF2F7]/70 px-4 py-3 text-left text-xs font-bold text-[#1E3A5F] cursor-pointer"
            >
              <span className="truncate">
                Konu Listesi ({filteredLessons.length}) —{' '}
                {activeLesson?.baslik ?? 'Konu Seç'}
              </span>
              {mobileListOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>
          </div>

          {/* Main Split Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Topic Index (always visible on desktop, collapsible drawer on mobile) */}
        <aside
          className={`${
            mobileListOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-4 space-y-2 max-h-[420px] lg:max-h-[760px] overflow-y-auto pr-1`}
        >
          {filteredLessons.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
              Aramanıza uygun konu bulunamadı.
            </div>
          ) : (
            filteredLessons.map((lesson) => {
              const isSelected = activeLesson?.id === lesson.id;
              const isDone = Boolean(state.completedLessons[lesson.id]);
              const subj = SUBJECT_MAP[lesson.ders_id];

              return (
                <button
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson)}
                  className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#1E3A5F] bg-[#EEF2F7]/75 shadow-2xs'
                      : 'border-slate-200 bg-white hover:border-[#1E3A5F]/40 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#1E3A5F]/10 px-2 py-0.5 text-[10px] font-bold text-[#1E3A5F]">
                      {subj?.code ?? lesson.ders_id}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span>{lesson.sure_dk} dk</span>
                      {isDone && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">
                    {lesson.baslik}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#8E6F10] font-medium truncate">
                    <span>{lesson.hafiza_sifresi.sembol}</span>
                    <span className="truncate">Şifre: {lesson.hafiza_sifresi.kod}</span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Right Interactive Study Canvas */}
        <div className="lg:col-span-8">
          {!activeLesson ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Soldaki listeden çalışmak istediğiniz konuyu seçin.
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7 space-y-6">
              {/* Lesson Header + Prominent "Anlamadım" Button */}
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#1E3A5F] px-2.5 py-0.5 text-xs font-bold text-white">
                      {SUBJECT_MAP[activeLesson.ders_id]?.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {activeLesson.sure_dk} dk okuma
                    </span>
                  </div>
                  <h2 className="font-academic text-2xl font-bold text-[#1E3A5F]">
                    {activeLesson.baslik}
                  </h2>
                  <p className="text-sm text-slate-600">{activeLesson.alt_baslik}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleAskNotUnderstood('simple')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D595] bg-[#FBF6E6] px-3 py-2 text-xs font-semibold text-[#7D610C] transition hover:bg-[#F3DE9A]/60 cursor-pointer"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Basit Anlat
                  </button>
                  <button
                    onClick={() => toggleBookmark(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      bookmarks[activeLesson.id]
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {bookmarks[activeLesson.id] ? '★ Yer İmli' : '☆ Yer İmi'}
                  </button>
                  <button
                    onClick={() => onToggleCompleted(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      state.completedLessons[activeLesson.id]
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {state.completedLessons[activeLesson.id]
                      ? 'Tamamlandı'
                      : 'Tamamlandı İşaretle'}
                  </button>
                </div>
              </div>

              {/* Compact personal note per lesson */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Kişisel Notum (bu cihazda saklanır)
                </label>
                <textarea
                  rows={2}
                  value={notes[activeLesson.id] ?? ''}
                  onChange={(e) => updateNote(activeLesson.id, e.target.value)}
                  placeholder="Bu konuyla ilgili kendi hatırlatmanı veya şifreni yaz..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>

              {/* "ANLAMADIM" DYNAMIC AI & VISUAL PANEL */}
              {showSimplePanel && (
                <div className="rounded-2xl border-2 border-[#C9A227] bg-[#FBF6E6]/45 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-[#8E6F10]" />
                      <h3 className="font-academic text-lg font-bold text-[#1E3A5F]">
                        Sadeleştirilmiş & Görsel Anlatım Asistanı
                      </h3>
                    </div>
                    <button
                      onClick={() => setShowSimplePanel(false)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Kapat
                    </button>
                  </div>

                  {/* Optional specific confusion prompt */}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={confusionInput}
                      onChange={(e) => setConfusionInput(e.target.value)}
                      placeholder="Özellikle takıldığın bir nokta var mı? (ör. 30 gün ile 60 gün farkı...)"
                      className="flex-1 rounded-lg border border-[#E8D595] bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
                    />
                    <button
                      onClick={() => handleAskNotUnderstood('simple')}
                      disabled={aiLoading}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-bold text-white hover:bg-[#162C49] disabled:opacity-50 cursor-pointer"
                    >
                      {aiLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="h-3.5 w-3.5" />
                      )}
                      {aiHealth?.aiConfigured ? 'Canlı AI ile Yeniden Anlat' : 'Sadeleştir'}
                    </button>
                  </div>

                  {!aiHealth?.aiConfigured && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-white px-4 py-3 text-xs">
                      <span className="text-slate-700">
                        <strong>Çevrimdışı Hızlı Özet Gösteriliyor:</strong> Canlı Gemini AI
                        ile sınırsız yeni günlük örnek ve özel SVG şema üretmek için ücretsiz
                        Gemini API anahtarınızı bağlayın.
                      </span>
                      <button
                        onClick={onOpenAiConfig}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 font-bold text-white hover:bg-[#162C49] cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Gemini AI Bağla
                      </button>
                    </div>
                  )}

                  {aiError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                      {aiError}
                    </div>
                  )}

                  {aiLoading ? (
                    <div className="flex items-center justify-center gap-2.5 py-10 text-sm font-semibold text-[#1E3A5F]">
                      <Loader2 className="h-5 w-5 animate-spin text-[#C9A227]" />
                      Gemini AI kaynak PDF&apos;den senin için sade anlatım ve görsel şema
                      hazırlıyor...
                    </div>
                  ) : activeAiResult ? (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-base font-bold text-[#1E3A5F]">
                            {activeAiResult.data.headline}
                          </h4>
                          <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Canlı AI ({activeAiResult.modelUsed})
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                          {activeAiResult.data.simpleExplanation}
                        </p>
                      </div>

                      {/* Live AI SVG Diagram */}
                      {activeAiResult.data.svgDiagram && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
                            Görsel Kavram Şeması
                          </div>
                          <div
                            className="w-full overflow-x-auto flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
                            dangerouslySetInnerHTML={{
                              __html: activeAiResult.data.svgDiagram,
                            }}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-[#1E3A5F]/15 bg-white p-4 space-y-1.5">
                          <div className="text-xs font-bold text-[#1E3A5F]">
                            💡 {activeAiResult.data.dailyAnalogy.title}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700">
                            {activeAiResult.data.dailyAnalogy.story}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E8D595] bg-white p-4 space-y-1.5">
                          <div className="text-xs font-bold text-[#8E6F10]">
                            🔑 Yeni Şifre: {activeAiResult.data.mnemonic.code}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700">
                            {activeAiResult.data.mnemonic.breakdown}
                          </p>
                        </div>
                      </div>

                      {activeAiResult.data.keyTakeaways?.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
                          <div className="text-xs font-bold text-[#1E3A5F]">
                            Sınavda Kurtarıcı Altın Kurallar
                          </div>
                          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                            {activeAiResult.data.keyTakeaways.map((t, i) => (
                              <li key={i}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Interactive Follow-ups */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          onClick={() => handleAskNotUnderstood('another_example')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#EEF2F7] cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Farklı Bir Günlük Örnekle Anlat
                        </button>
                        <button
                          onClick={() => handleAskNotUnderstood('deeper_visual')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#EEF2F7] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Karşılaştırma Şeması Çiz
                        </button>
                        <button
                          onClick={() =>
                            onLaunchAiQuizForTopic(
                              activeLesson.ders_id,
                              activeLesson.unit_id,
                              activeLesson.baslik,
                              activeLesson.baslik
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#162C49] cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#F3DE9A]" />
                          Bu Konudan AI Testi Üret
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Built-in visual step-by-step fallback */
                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
                      <p className="text-sm leading-relaxed text-slate-800">
                        {activeLesson.basit_anlatim.ozet}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {activeLesson.basit_anlatim.adimlar.map((step, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-[#1E3A5F]/20 bg-[#EEF2F7]/50 p-3.5 space-y-1"
                          >
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1E3A5F] text-xs font-bold text-white">
                              {idx + 1}
                            </span>
                            <p className="text-xs font-medium text-slate-800 leading-relaxed">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Lesson Summary */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Konu Özeti
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800">
                  {activeLesson.ozet}
                </p>
              </div>

              {/* Integrated Aesthetic Visual Concept Map */}
              <LessonConceptMap maps={getConceptMapsForLesson(activeLesson)} />

              {/* Memory Mnemonic / Code Card */}
              <div className="rounded-xl border border-[#E8D595] bg-[#FBF6E6]/65 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E6F10]">
                  <span className="text-base">{activeLesson.hafiza_sifresi.sembol}</span>
                  <span>Hafıza Şifresi & Sembolik Kodlama</span>
                </div>
                <div className="inline-block rounded-lg bg-[#1E3A5F] px-3.5 py-1.5 text-sm font-bold tracking-wide text-[#F3DE9A]">
                  {activeLesson.hafiza_sifresi.kod}
                </div>
                <p className="text-sm leading-relaxed text-slate-800">
                  {activeLesson.hafiza_sifresi.acilim}
                </p>
              </div>

              {/* Key Points with Integrated Inline Mnemonic Codes */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Sınav Odaklı Kilit Noktalar & İlgili Kodlamalar
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeLesson.kilit_maddeler.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-[#1E3A5F]">
                          {idx + 1}. {item.baslik}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-700">
                          {item.icerik}
                        </p>
                      </div>
                      {item.kodlama && (
                        <div className="rounded-lg border border-[#E8D595] bg-[#FBF6E6]/85 px-3 py-2 space-y-0.5">
                          <div className="text-[11px] font-bold text-[#7D610C]">
                            🔑 Kodlama: {item.kodlama.kod}
                          </div>
                          <p className="text-[11px] leading-snug text-slate-700">
                            {item.kodlama.acilim}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily Life / School Example + Exam Trap */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#1E3A5F]/20 bg-[#EEF2F7]/50 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F]">
                    <Lightbulb className="h-4 w-4 text-[#C9A227]" />
                    {activeLesson.gunluk_hayat_ornegi.baslik}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-800">
                    {activeLesson.gunluk_hayat_ornegi.senaryo}
                  </p>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                    <AlertTriangle className="h-4 w-4" />
                    ÖSYM Sınav Tuzağı / Karıştırılan Nokta
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-rose-950/90">
                    {activeLesson.sinav_tuzagi}
                  </p>
                </div>
              </div>

              {/* Interactive Mini Check Question */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
                  Hızlı Kavrama Kontrolü
                </div>
                <div className="text-sm font-semibold text-slate-900">
                  <RichStem text={activeLesson.mini_kontrol.soru} />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeLesson.mini_kontrol.secenekler.map((opt, idx) => {
                    const picked = miniSelected[activeLesson.id];
                    const isPicked = picked === idx;
                    const isRight = idx === activeLesson.mini_kontrol.dogru_index;
                    let cls =
                      'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-[#1E3A5F]/40';
                    if (picked !== undefined) {
                      if (isRight)
                        cls =
                          'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900';
                      else if (isPicked)
                        cls = 'border-rose-400 bg-rose-50 font-semibold text-rose-900';
                      else cls = 'border-slate-200 bg-white text-slate-400';
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() =>
                          setMiniSelected((prev) => ({
                            ...prev,
                            [activeLesson.id]: idx,
                          }))
                        }
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition cursor-pointer ${cls}`}
                      >
                        <span className="font-bold mr-1.5">
                          {['A', 'B', 'C', 'D'][idx]})
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {miniSelected[activeLesson.id] !== undefined && (
                  <div className="rounded-lg bg-[#EEF2F7]/70 px-3.5 py-2.5 text-xs text-slate-800">
                    <strong className="text-[#1E3A5F]">Açıklama: </strong>
                    {activeLesson.mini_kontrol.aciklama}
                  </div>
                )}
              </div>

              {/* Official PDF Source Drawer + AI Test CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  onClick={handleToggleExcerpt}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#1E3A5F]" />
                  Resmî PDF Hafıza Metnini Gör
                  {showExcerpt ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  onClick={() =>
                    onLaunchAiQuizForTopic(
                      activeLesson.ders_id,
                      activeLesson.unit_id,
                      activeLesson.baslik,
                      activeLesson.baslik
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-bold text-white hover:bg-[#162C49] cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#F3DE9A]" />
                  Bu Konudan Sınırsız AI Testi Oluştur
                </button>
              </div>

              {showExcerpt && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  {excerptLoading ? (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin" /> PDF hafızasından
                      yükleniyor...
                    </div>
                  ) : (
                    <>
                      {excerptData?.sources && excerptData.sources.length > 0 && (
                        <div className="text-[11px] font-bold text-[#1E3A5F]">
                          Kaynaklar: {excerptData.sources.join(' • ')}
                        </div>
                      )}
                      <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                        {excerptData?.text || 'Metin bulunamadı.'}
                      </pre>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
};
