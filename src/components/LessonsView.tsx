import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Lightbulb,
  Loader2,
  NotebookPen,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Star,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { requestAiExplain } from '../api/aiClient';
import { isTtsSupported, speakTurkish, stopSpeech } from '../lib/tts';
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
import { VisualAtlasView } from './VisualAtlasView';

interface LessonsViewProps {
  state: StudyState;
  aiHealth: AiHealthStatus | null;
  onToggleCompleted: (lessonId: string) => void;
  onOpenAiConfig: () => void;
  onLaunchAiQuizForTopic: (
    subjectId: SubjectId,
    unitId: string,
    unitTitle: string,
    topicFocus: string
  ) => void;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  state,
  aiHealth,
  onToggleCompleted,
  onOpenAiConfig,
  onLaunchAiQuizForTopic,
}) => {
  const [viewMode, setViewMode] = useState<'lessons' | 'codes' | 'atlas'>('lessons');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);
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
  const [showNoteBox, setShowNoteBox] = useState<boolean>(false);

  // Codes tab: Active Recall ("Açılımları Gizle") & collapsible subject groups
  const [hideCodeAnswers, setHideCodeAnswers] = useState<boolean>(false);
  const [revealedCodes, setRevealedCodes] = useState<Record<string, boolean>>({});
  const [collapsedSubjects, setCollapsedSubjects] = useState<Record<string, boolean>>({});

  // Mini check state per lesson
  const [miniSelected, setMiniSelected] = useState<Record<string, number>>({});

  // Audio summary (Web Speech API Turkish TTS)
  const ttsSupported = useMemo(() => isTtsSupported(), []);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<1 | 1.2>(1);

  useEffect(() => {
    stopSpeech();
    setIsSpeaking(false);
    return () => {
      stopSpeech();
    };
  }, [activeLessonId]);

  const handleToggleSpeakLesson = (overrideRate?: 1 | 1.2) => {
    if (!activeLesson) return;
    const rateToUse = overrideRate ?? speechRate;
    if (isSpeaking && !overrideRate) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const script = [
      activeLesson.baslik,
      `Konu özeti: ${activeLesson.ozet}`,
      `Hafıza şifresi, ${activeLesson.hafiza_sifresi.kod}: ${activeLesson.hafiza_sifresi.acilim}`,
      `ÖSYM sınav tuzağı: ${activeLesson.sinav_tuzagi}`,
    ].join('. ');
    setIsSpeaking(true);
    speakTurkish(script, {
      rate: rateToUse,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  // "Basit Anlat" panel state
  const [showSimplePanel, setShowSimplePanel] = useState(false);
  const [confusionInput, setConfusionInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiExplain, setAiExplain] = useState<{
    lessonId: string;
    modelUsed: string;
    data: AiExplainPayload;
  } | null>(null);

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

  const bookmarkCount = Object.values(bookmarks).filter(Boolean).length;

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return portalData.lessons.filter((l) => {
      if (selectedSubject !== 'all' && l.ders_id !== selectedSubject) return false;
      if (onlyBookmarked && !bookmarks[l.id]) return false;
      if (!q) return true;
      const inlineCodes = l.kilit_maddeler
        .map((m) => `${m.kodlama?.kod ?? ''} ${m.kodlama?.acilim ?? ''}`)
        .join(' ');
      const hay =
        `${l.baslik} ${l.alt_baslik} ${l.ozet} ${l.hafiza_sifresi.kod} ${l.hafiza_sifresi.acilim} ${inlineCodes}`.toLocaleLowerCase(
          'tr-TR'
        );
      return hay.includes(q);
    });
  }, [selectedSubject, onlyBookmarked, bookmarks, search]);

  const activeLesson: InteractiveLesson | null = useMemo(() => {
    return (
      filteredLessons.find((l) => l.id === activeLessonId) ??
      filteredLessons[0] ??
      null
    );
  }, [filteredLessons, activeLessonId]);

  const activeIndex = activeLesson
    ? filteredLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const prevLesson = activeIndex > 0 ? filteredLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < filteredLessons.length - 1
      ? filteredLessons[activeIndex + 1]
      : null;

  const completedCount = portalData.lessons.filter(
    (l) => state.completedLessons[l.id]
  ).length;

  const totalInlineCodes = useMemo(
    () =>
      portalData.lessons.reduce(
        (acc, l) =>
          acc + 1 + l.kilit_maddeler.filter((m) => Boolean(m.kodlama)).length,
        0
      ),
    []
  );

  const handleSelectLesson = (lesson: InteractiveLesson) => {
    setActiveLessonId(lesson.id);
    setShowSimplePanel(false);
    setShowNoteBox(false);
    setAiError(null);
    setConfusionInput('');
    setMobileListOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskNotUnderstood = async (
    mode: 'simple' | 'deeper_visual' | 'another_example' = 'simple'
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
        userConfusion: confusionInput.trim() || undefined,
        mode,
      });
      setAiExplain({
        lessonId: activeLesson.id,
        modelUsed: res.modelUsed,
        data: res.data,
      });
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Canlı AI açıklaması alınamadı. Yerleşik sade anlatımı kullanabilirsiniz.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const liveExplainForThisLesson =
    aiExplain && activeLesson && aiExplain.lessonId === activeLesson.id
      ? aiExplain
      : null;

  const hasNoteForActive = Boolean(activeLesson && notes[activeLesson.id]?.trim());

  return (
    <div className="space-y-4">
      {/* Compact Borderless Top Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-academic text-xl sm:text-2xl font-bold text-[#1E3A5F]">
              Konu Anlatımı
            </h1>
            <span className="text-xs font-medium text-[#686C74] tabular-nums">
              {completedCount}/{portalData.lessons.length} tamamlandı
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#E6E2DA] bg-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('lessons')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition cursor-pointer ${
                  viewMode === 'lessons'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#52555A] hover:text-[#1A1D21]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Konular
              </button>
              <button
                type="button"
                onClick={() => setViewMode('codes')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition cursor-pointer ${
                  viewMode === 'codes'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#52555A] hover:text-[#1A1D21]'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Kodlamalar ({totalInlineCodes})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('atlas')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition cursor-pointer ${
                  viewMode === 'atlas'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#52555A] hover:text-[#1A1D21]'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                Görsel Atlas
              </button>
            </div>
          </div>
        </div>

        {/* Single Compact Filter & Search Row */}
        {viewMode !== 'atlas' && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedSubject('all')}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedSubject === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
              }`}
            >
              Tümü
            </button>
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSubject(s.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedSubject === s.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                }`}
              >
                {s.shortName}
              </button>
            ))}
            {viewMode === 'lessons' && (
              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  onlyBookmarked
                    ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B]'
                    : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                }`}
              >
                <Star
                  className={`h-3 w-3 ${onlyBookmarked ? 'fill-[#9E7B2F] text-[#9E7B2F]' : ''}`}
                />
                Yer İmli ({bookmarkCount})
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#686C74]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Konu veya şifre ara..."
              className="w-full rounded-lg border border-[#E6E2DA] bg-white py-1.5 pl-8 pr-7 text-xs text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#686C74] hover:text-[#1A1D21] cursor-pointer"
                aria-label="Aramayı temizle"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        )}
      </div>

      {/* VIEW MODE 3: VISUAL ATLAS (HISTORY TIMELINE & TURKEY GEOGRAPHY SVG) */}
      {viewMode === 'atlas' ? (
        <VisualAtlasView />
      ) : viewMode === 'codes' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E2DA] bg-white px-4 py-3">
            <span className="text-xs font-medium text-[#52555A]">
              Açılımları gizleyip şifreye dokunarak kendini hızlıca test edebilirsin.
            </span>
            <button
              type="button"
              onClick={() => {
                setHideCodeAnswers((v) => !v);
                setRevealedCodes({});
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                hideCodeAnswers
                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                  : 'border-[#E6E2DA] bg-[#F8F7F4] text-[#52555A] hover:bg-[#F2EFE9]'
              }`}
            >
              {hideCodeAnswers ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Tüm Açılımları Göster
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Kendini Test Et (Açılımları Gizle)
                </>
              )}
            </button>
          </div>

          {SUBJECTS.filter(
            (s) => selectedSubject === 'all' || s.id === selectedSubject
          ).map((subj) => {
            const subjLessons = filteredLessons.filter((l) => l.ders_id === subj.id);
            if (subjLessons.length === 0) return null;
            const isCollapsed = Boolean(collapsedSubjects[subj.id]);

            return (
              <section
                key={subj.id}
                className="rounded-xl border border-[#E6E2DA] bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedSubjects((prev) => ({
                      ...prev,
                      [subj.id]: !prev[subj.id],
                    }))
                  }
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[#F8F7F4] transition cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white">
                      {subj.code}
                    </span>
                    <h2 className="font-academic text-base font-bold text-[#1E3A5F]">
                      {subj.name}
                    </h2>
                    <span className="text-xs text-[#686C74]">
                      ({subjLessons.length} konu)
                    </span>
                  </div>
                  {isCollapsed ? (
                    <ChevronDown className="h-4 w-4 text-[#686C74]" />
                  ) : (
                    <ChevronUp className="h-4 w-4 text-[#686C74]" />
                  )}
                </button>

                {!isCollapsed && (
                  <div className="border-t border-[#E6E2DA] divide-y divide-[#E6E2DA]/70">
                    {subjLessons.map((lesson) => {
                      const inlineItems = lesson.kilit_maddeler.filter((m) =>
                        Boolean(m.kodlama)
                      );
                      const mainKey = `${lesson.id}-main`;
                      const mainHidden = hideCodeAnswers && !revealedCodes[mainKey];

                      return (
                        <div key={lesson.id} className="p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#1A1D21]">
                              {lesson.baslik}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setViewMode('lessons');
                                handleSelectLesson(lesson);
                              }}
                              className="shrink-0 text-xs font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
                            >
                              Konuyu Aç →
                            </button>
                          </div>

                          <div
                            onClick={() =>
                              hideCodeAnswers &&
                              setRevealedCodes((p) => ({
                                ...p,
                                [mainKey]: !p[mainKey],
                              }))
                            }
                            className={`border-l-[3px] border-[#9E7B2F] pl-3 py-1 space-y-1 ${
                              hideCodeAnswers ? 'cursor-pointer hover:bg-[#F6F1E3]/45 rounded-r' : ''
                            }`}
                          >
                            <div className="text-xs font-bold text-[#1E3A5F]">
                              {lesson.hafiza_sifresi.kod}
                            </div>
                            {mainHidden ? (
                              <span className="inline-block rounded bg-[#F2EFE9] px-2.5 py-1 text-xs text-[#686C74]">
                                Açılımı görmek için dokun...
                              </span>
                            ) : (
                              <p className="text-xs sm:text-sm leading-relaxed text-[#52555A]">
                                {lesson.hafiza_sifresi.acilim}
                              </p>
                            )}
                          </div>

                          {inlineItems.length > 0 && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
                              {inlineItems.map((m, idx) => {
                                const subKey = `${lesson.id}-${idx}`;
                                const subHidden =
                                  hideCodeAnswers && !revealedCodes[subKey];
                                return (
                                  <div
                                    key={idx}
                                    onClick={() =>
                                      hideCodeAnswers &&
                                      setRevealedCodes((p) => ({
                                        ...p,
                                        [subKey]: !p[subKey],
                                      }))
                                    }
                                    className={`rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] px-3 py-2 space-y-0.5 ${
                                      hideCodeAnswers
                                        ? 'cursor-pointer hover:border-[#9E7B2F]/60'
                                        : ''
                                    }`}
                                  >
                                    <div className="text-xs font-bold text-[#1E3A5F]">
                                      {m.kodlama!.kod}
                                    </div>
                                    <div className="text-[11px] font-medium text-[#686C74]">
                                      {m.baslik}
                                    </div>
                                    {subHidden ? (
                                      <span className="inline-block rounded bg-[#F2EFE9] px-2.5 py-1 text-xs text-[#686C74]">
                                        Dokun ve kontrol et...
                                      </span>
                                    ) : (
                                      <p className="text-xs leading-relaxed text-[#52555A]">
                                        {m.kodlama!.acilim}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <>
          {/* Mobile Topic Picker Trigger */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileListOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#E6E2DA] bg-white px-4 py-3 text-left text-xs font-bold text-[#1E3A5F] cursor-pointer"
            >
              <span className="truncate">
                Konu Listesi ({filteredLessons.length}) —{' '}
                {activeLesson?.baslik ?? 'Konu Seç'}
              </span>
              {mobileListOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-[#686C74]" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-[#686C74]" />
              )}
            </button>
          </div>

          {/* Main Split Layout: Clean 3-col sticky sidebar + 9-col calm textbook reader */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <aside
              className={`${
                mobileListOpen ? 'block' : 'hidden'
              } lg:block lg:col-span-3 lg:sticky lg:top-20 rounded-xl border border-[#E6E2DA] bg-white p-2 max-h-[65vh] lg:max-h-[calc(100vh-110px)] overflow-y-auto space-y-0.5`}
            >
              {filteredLessons.length === 0 ? (
                <div className="p-5 text-center text-xs text-[#686C74]">
                  {onlyBookmarked
                    ? 'Henüz yer imli konu yok.'
                    : 'Aramanıza uygun konu bulunamadı.'}
                </div>
              ) : (
                filteredLessons.map((lesson) => {
                  const isSelected = activeLesson?.id === lesson.id;
                  const isDone = Boolean(state.completedLessons[lesson.id]);
                  const isMarked = Boolean(bookmarks[lesson.id]);
                  const subj = SUBJECT_MAP[lesson.ders_id];

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => handleSelectLesson(lesson)}
                      className={`flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition cursor-pointer ${
                        isSelected
                          ? 'border-l-2 border-[#1E3A5F] bg-[#EDF1F6] text-[#1E3A5F]'
                          : 'border-l-2 border-transparent text-[#52555A] hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-[#686C74]">
                          {subj?.code}
                        </div>
                        <div
                          className={`text-xs leading-snug ${
                            isSelected ? 'font-bold text-[#1E3A5F]' : 'font-medium text-[#1A1D21]'
                          }`}
                        >
                          {lesson.baslik}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 pt-0.5">
                        {isMarked && (
                          <Star className="h-3.5 w-3.5 fill-[#9E7B2F] text-[#9E7B2F]" />
                        )}
                        {isDone && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                      </div>
                    </button>
                  );
                })
              )}
            </aside>

            {/* Right Calm Textbook Reading Pane */}
            <div className="lg:col-span-9">
              {!activeLesson ? (
                <div className="rounded-xl border border-[#E6E2DA] bg-white p-10 text-center text-sm text-[#686C74]">
                  Okumak için listeden bir konu seçin.
                </div>
              ) : (
                <article className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-8 space-y-7">
                  {/* Lesson Header */}
                  <header className="space-y-4 border-b border-[#E6E2DA] pb-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[#686C74]">
                        <span className="font-bold text-[#1E3A5F]">
                          {SUBJECT_MAP[activeLesson.ders_id]?.name}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {activeLesson.sure_dk} dk
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {ttsSupported && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleSpeakLesson()}
                              aria-label={isSpeaking ? 'Sesli özeti durdur' : '90 saniyelik konu özetini dinle'}
                              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                isSpeaking
                                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                                  : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                              }`}
                            >
                              {isSpeaking ? (
                                <>
                                  <Square className="h-3 w-3 fill-current" />
                                  Durdur
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-3.5 w-3.5" />
                                  Dinle
                                </>
                              )}
                            </button>
                            {isSpeaking && (
                              <button
                                type="button"
                                onClick={() => {
                                  const nextRate = speechRate === 1 ? 1.2 : 1;
                                  setSpeechRate(nextRate);
                                  handleToggleSpeakLesson(nextRate);
                                }}
                                className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E6E2DA] bg-[#F2EFE9] px-2 text-[11px] font-semibold text-[#1E3A5F] tabular-nums cursor-pointer"
                                title="Okuma hızını değiştir"
                              >
                                {speechRate}x
                              </button>
                            )}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAskNotUnderstood('simple')}
                          aria-label="Basit anlatımı aç"
                          className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            showSimplePanel
                              ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B]'
                              : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                          }`}
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          Basit Anlat
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowNoteBox((v) => !v)}
                          aria-label="Kişisel notumu aç veya kapat"
                          className={`relative inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            showNoteBox || hasNoteForActive
                              ? 'border-[#1E3A5F]/30 bg-[#EDF1F6] text-[#1E3A5F]'
                              : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                          }`}
                        >
                          <NotebookPen className="h-3.5 w-3.5" />
                          Notum
                          {hasNoteForActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#9E7B2F]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(activeLesson.id)}
                          aria-label="Yer imi ekle veya kaldır"
                          className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            bookmarks[activeLesson.id]
                              ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B]'
                              : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              bookmarks[activeLesson.id]
                                ? 'fill-[#9E7B2F] text-[#9E7B2F]'
                                : ''
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleCompleted(activeLesson.id)}
                          aria-label={
                            state.completedLessons[activeLesson.id]
                              ? 'Tamamlandı işaretini kaldır'
                              : 'Konuyu tamamlandı olarak işaretle'
                          }
                          className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            state.completedLessons[activeLesson.id]
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">
                            {state.completedLessons[activeLesson.id]
                              ? 'Tamamlandı'
                              : 'Tamamla'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h2 className="font-academic text-2xl sm:text-[26px] font-bold leading-snug text-[#1E3A5F]">
                        {activeLesson.baslik}
                      </h2>
                      <p className="text-sm text-[#686C74]">
                        {activeLesson.alt_baslik}
                      </p>
                    </div>
                  </header>

                  {/* Collapsible Personal Note (hidden by default so reading starts immediately) */}
                  {showNoteBox && (
                    <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#52555A]">
                          Kişisel Notum (bu cihazda saklanır)
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowNoteBox(false)}
                          className="text-xs text-[#686C74] hover:text-[#1A1D21] cursor-pointer"
                        >
                          Kapat
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={notes[activeLesson.id] ?? ''}
                        onChange={(e) => updateNote(activeLesson.id, e.target.value)}
                        placeholder="Bu konuyla ilgili kendi hatırlatmanı veya şifreni yaz..."
                        className="w-full rounded-lg border border-[#E6E2DA] bg-white px-3 py-2 text-sm text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
                      />
                    </div>
                  )}

                  {/* "Basit Anlat" Drawer (calm single-border, zero dead inputs when AI is off) */}
                  {showSimplePanel && (
                    <div className="rounded-xl border border-[#E2D5B5] bg-[#F6F1E3]/55 p-4 sm:p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-[#7A5C1B]" />
                          <h3 className="text-sm font-bold text-[#1E3A5F]">
                            Sadeleştirilmiş Anlatım
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowSimplePanel(false)}
                          className="text-xs font-semibold text-[#686C74] hover:text-[#1A1D21] cursor-pointer"
                        >
                          Kapat
                        </button>
                      </div>

                      {aiHealth?.aiConfigured ? (
                        <>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={confusionInput}
                              onChange={(e) => setConfusionInput(e.target.value)}
                              placeholder="Takıldığın noktayı yaz (isteğe bağlı)..."
                              className="flex-1 rounded-lg border border-[#E6E2DA] bg-white px-3 py-2 text-xs text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAskNotUnderstood('simple')}
                                disabled={aiLoading}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A5F] px-3 py-2 text-xs font-semibold text-white hover:bg-[#162C49] disabled:opacity-60 cursor-pointer"
                              >
                                {aiLoading ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Wand2 className="h-3.5 w-3.5" />
                                )}
                                Sadeleştir
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAskNotUnderstood('deeper_visual')}
                                disabled={aiLoading}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2DA] bg-white px-3 py-2 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] disabled:opacity-60 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Şema Çiz
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAskNotUnderstood('another_example')}
                                disabled={aiLoading}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2DA] bg-white px-3 py-2 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] disabled:opacity-60 cursor-pointer"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Başka Örnek
                              </button>
                            </div>
                          </div>

                          {aiError && (
                            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                              {aiError}
                            </div>
                          )}

                          {aiLoading && (
                            <div className="flex items-center gap-2 py-2 text-xs font-medium text-[#1E3A5F]">
                              <Loader2 className="h-4 w-4 animate-spin text-[#9E7B2F]" />
                              Konu içeriğinden sade anlatım hazırlanıyor...
                            </div>
                          )}

                          {liveExplainForThisLesson && (
                            <div className="space-y-3 rounded-xl border border-[#E6E2DA] bg-white p-4">
                              <div className="text-sm font-bold text-[#1E3A5F]">
                                {liveExplainForThisLesson.data.headline}
                              </div>
                              <p className="text-sm leading-relaxed text-[#1A1D21]">
                                {liveExplainForThisLesson.data.simpleExplanation}
                              </p>
                              {liveExplainForThisLesson.data.keyTakeaways.length > 0 && (
                                <ol className="list-decimal pl-5 space-y-1 text-sm text-[#52555A]">
                                  {liveExplainForThisLesson.data.keyTakeaways.map((ad, idx) => (
                                    <li key={idx}>{ad}</li>
                                  ))}
                                </ol>
                              )}
                              {liveExplainForThisLesson.data.svgDiagram && (
                                <div
                                  className="overflow-x-auto rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] p-3"
                                  dangerouslySetInnerHTML={{
                                    __html: liveExplainForThisLesson.data.svgDiagram,
                                  }}
                                />
                              )}
                              {liveExplainForThisLesson.data.mnemonic?.code && (
                                <div className="border-l-[3px] border-[#9E7B2F] pl-3 text-xs text-[#52555A]">
                                  <strong className="text-[#7A5C1B]">
                                    {liveExplainForThisLesson.data.mnemonic.code}:{' '}
                                  </strong>
                                  {liveExplainForThisLesson.data.mnemonic.breakdown}
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center justify-between gap-2 text-xs text-[#52555A]">
                          <span>Yerleşik 3 adımlı özet gösteriliyor.</span>
                          <button
                            type="button"
                            onClick={onOpenAiConfig}
                            className="font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
                          >
                            Canlı AI Bağla →
                          </button>
                        </div>
                      )}

                      {/* Built-in Instant Summary */}
                      {!liveExplainForThisLesson && (
                        <div className="space-y-2.5 rounded-xl border border-[#E6E2DA] bg-white p-4">
                          <p className="text-sm leading-relaxed text-[#1A1D21]">
                            {activeLesson.basit_anlatim.ozet}
                          </p>
                          <ol className="list-decimal pl-5 space-y-1 text-sm leading-relaxed text-[#52555A]">
                            {activeLesson.basit_anlatim.adimlar.map((step, idx) => (
                              <li key={idx}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Main Reading Flow (optimal <= 65ch editorial reading measure) */}
                  <div className="max-w-[65ch] space-y-7">
                    {/* Summary */}
                    <section className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                        Konu Özeti
                      </h3>
                      <p className="reading-prose text-[15px] sm:text-base leading-7 text-[#1A1D21]">
                        {activeLesson.ozet}
                      </p>
                    </section>

                    {/* Memory Code Callout (clean left-border, calm surface) */}
                    <section className="border-l-[3px] border-[#9E7B2F] bg-[#F6F1E3]/50 rounded-r-xl px-4 py-3.5 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#7A5C1B]">
                        <span>Hafıza Şifresi</span>
                        <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-xs font-bold text-[#F6F1E3]">
                          {activeLesson.hafiza_sifresi.kod}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#1A1D21]">
                        {activeLesson.hafiza_sifresi.acilim}
                      </p>
                    </section>

                    {/* Key Points (numbered clean textbook blocks, no 2-column gray boxes) */}
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#686C74]">
                        Kilit Noktalar
                      </h3>
                      <div className="divide-y divide-[#E6E2DA]/70">
                        {activeLesson.kilit_maddeler.map((item, idx) => (
                          <div key={idx} className="py-5 first:pt-0 last:pb-0 space-y-2">
                            <h4 className="text-[15px] font-bold text-[#1E3A5F]">
                              {idx + 1}. {item.baslik}
                            </h4>
                            <p className="reading-prose text-[15px] leading-[1.75] text-[#52555A]">
                              {item.icerik}
                            </p>
                            {item.kodlama && (
                              <div className="border-l-[3px] border-[#9E7B2F] pl-3 py-0.5 text-xs text-[#52555A]">
                                <span className="font-bold text-[#7A5C1B]">
                                  Kodlama ({item.kodlama.kod}):{' '}
                                </span>
                                {item.kodlama.acilim}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Integrated Concept Map (placed after Key Points as visual reinforcement) */}
                    <LessonConceptMap maps={getConceptMapsForLesson(activeLesson)} />

                    {/* Daily Life Example & Exam Trap (clean left-border callouts) */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="border-l-[3px] border-[#1E3A5F] bg-[#EDF1F6]/50 rounded-r-xl px-4 py-3.5 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F]">
                          <Lightbulb className="h-3.5 w-3.5 text-[#9E7B2F]" />
                          {activeLesson.gunluk_hayat_ornegi.baslik}
                        </div>
                        <p className="text-sm leading-relaxed text-[#1A1D21]">
                          {activeLesson.gunluk_hayat_ornegi.senaryo}
                        </p>
                      </div>

                      <div className="border-l-[3px] border-rose-500 bg-rose-50/35 rounded-r-xl px-4 py-3.5 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          ÖSYM Sınav Tuzağı
                        </div>
                        <p className="text-sm leading-relaxed text-rose-950/90">
                          {activeLesson.sinav_tuzagi}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Mini Check */}
                    <section className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-4 sm:p-5 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
                        Hızlı Kavrama Kontrolü
                      </div>
                      <div className="text-sm sm:text-[15px] font-semibold text-[#1A1D21] leading-relaxed">
                        <RichStem text={activeLesson.mini_kontrol.soru} />
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {activeLesson.mini_kontrol.secenekler.map((opt, idx) => {
                          const picked = miniSelected[activeLesson.id];
                          const isPicked = picked === idx;
                          const isRight = idx === activeLesson.mini_kontrol.dogru_index;
                          let cls =
                            'border-[#E6E2DA] bg-white text-[#1A1D21] hover:border-[#1E3A5F]/40';
                          if (picked !== undefined) {
                            if (isRight)
                              cls =
                                'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900';
                            else if (isPicked)
                              cls = 'border-rose-400 bg-rose-50 font-semibold text-rose-900';
                            else cls = 'border-[#E6E2DA] bg-white text-[#686C74]';
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setMiniSelected((prev) => ({
                                  ...prev,
                                  [activeLesson.id]: idx,
                                }))
                              }
                              className={`rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}
                            >
                              <span className="font-bold mr-1.5">
                                {['A', 'B', 'C', 'D', 'E'][idx]})
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {miniSelected[activeLesson.id] !== undefined && (
                        <div className="rounded-lg bg-[#EDF1F6] px-3.5 py-2.5 text-xs sm:text-sm text-[#1A1D21] leading-relaxed">
                          <strong className="text-[#1E3A5F]">Açıklama: </strong>
                          {activeLesson.mini_kontrol.aciklama}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Bottom Navigation Bar: Prev / AI Quiz / Next */}
                  <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E6E2DA] pt-5">
                    <button
                      type="button"
                      disabled={!prevLesson}
                      onClick={() => prevLesson && handleSelectLesson(prevLesson)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#52555A] hover:bg-[#F8F7F4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Önceki Konu
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onLaunchAiQuizForTopic(
                          activeLesson.ders_id,
                          activeLesson.unit_id,
                          activeLesson.baslik,
                          activeLesson.baslik
                        )
                      }
                      className={`order-first sm:order-none w-full sm:w-auto justify-center inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        aiHealth?.aiConfigured
                          ? 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                          : 'border border-[#E6E2DA] bg-[#F8F7F4] text-[#52555A] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Bu Konudan Test Üret
                    </button>

                    <button
                      type="button"
                      disabled={!nextLesson}
                      onClick={() => nextLesson && handleSelectLesson(nextLesson)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#52555A] hover:bg-[#F8F7F4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Sonraki Konu
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </footer>
                </article>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
