import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Headphones,
  List,
  RotateCw,
  Search,
  Shuffle,
  Square,
  X,
} from 'lucide-react';
import { portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import { isTtsSupported, speakTurkish, stopSpeech } from '../lib/tts';
import type { FlashcardStatus, StudyState, SubjectId } from '../types';

interface FlashcardsViewProps {
  state: StudyState;
  onSetStatus: (cardId: string, status: FlashcardStatus | null) => void;
}

function getUnitShortLabel(dersId: SubjectId, modulId: string): string {
  const subj = SUBJECT_MAP[dersId];
  const unit = subj?.units.find((u) => u.id === modulId);
  if (!unit) return modulId;
  // Compact label for card header (e.g. "657 Sayılı DMK", "Modül 1", etc.)
  return unit.title.length > 34 ? `${unit.title.slice(0, 32)}…` : unit.title;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  state,
  onSetStatus,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'review' | 'learned'>('review');
  const [query, setQuery] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showDirectory, setShowDirectory] = useState<boolean>(false);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Headphone Auto-Flow Audio Mode (Front -> 3s active recall pause -> Flip & Back -> Next)
  const ttsSupported = useMemo(() => isTtsSupported(), []);
  const [audioPlaying, setAudioPlaying] = useState<boolean>(false);
  const [audioPhase, setAudioPhase] = useState<'front' | 'pause' | 'back' | null>(null);
  const [audioRate, setAudioRate] = useState<1 | 1.2 | 1.4>(1);
  const audioTimerRef = useRef<number | null>(null);

  const stopAudioFlow = () => {
    setAudioPlaying(false);
    setAudioPhase(null);
    stopSpeech();
    if (audioTimerRef.current !== null) {
      window.clearTimeout(audioTimerRef.current);
      audioTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopSpeech();
      if (audioTimerRef.current !== null) window.clearTimeout(audioTimerRef.current);
    };
  }, []);

  // Available units for the currently selected subject (only those that have cards)
  const subjectUnits = useMemo(() => {
    if (selectedSubject === 'all') return [];
    const subj = SUBJECT_MAP[selectedSubject];
    if (!subj) return [];
    const cardModuls = new Set(
      portalData.flashcards
        .filter((c) => c.ders_id === selectedSubject)
        .map((c) => c.modul_id)
    );
    return subj.units.filter((u) => cardModuls.has(u.id));
  }, [selectedSubject]);

  const filteredCards = useMemo(() => {
    const qLower = query.trim().toLocaleLowerCase('tr-TR');
    let list = portalData.flashcards.filter((card) => {
      if (selectedSubject !== 'all' && card.ders_id !== selectedSubject) return false;
      if (selectedUnit !== 'all' && card.modul_id !== selectedUnit) return false;
      const st = state.flashcardStatus[card.id];
      if (statusFilter === 'learned' && st !== 'learned') return false;
      if (statusFilter === 'review' && st === 'learned') return false;
      if (qLower) {
        const hay =
          `${card.kavram} ${card.tanim} ${card.karistirilan_kavram} ${card.farki}`.toLocaleLowerCase(
            'tr-TR'
          );
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    if (shuffledOrder) {
      const rank = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      list = [...list].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
    }

    return list;
  }, [
    selectedSubject,
    selectedUnit,
    statusFilter,
    query,
    state.flashcardStatus,
    shuffledOrder,
  ]);

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [selectedSubject, selectedUnit, statusFilter, query]);

  const safeIndex = Math.min(cardIndex, Math.max(0, filteredCards.length - 1));
  const currentCard = filteredCards[safeIndex] ?? null;

  // Drive headphone auto-flow loop whenever audioPlaying or currentCard changes
  useEffect(() => {
    if (!audioPlaying || !currentCard) return;
    let cancelled = false;

    const clearT = () => {
      if (audioTimerRef.current !== null) {
        window.clearTimeout(audioTimerRef.current);
        audioTimerRef.current = null;
      }
    };

    setIsFlipped(false);
    setAudioPhase('front');

    const frontText = currentCard.karistirilan_kavram
      ? `${currentCard.kavram}. Karıştırılan kavram: ${currentCard.karistirilan_kavram}.`
      : currentCard.kavram;

    speakTurkish(frontText, {
      rate: audioRate,
      onDone: () => {
        if (cancelled) return;
        setAudioPhase('pause');
        audioTimerRef.current = window.setTimeout(() => {
          if (cancelled) return;
          setIsFlipped(true);
          setAudioPhase('back');
          const backText = currentCard.farki
            ? `${currentCard.tanim}. Farkı: ${currentCard.farki}`
            : currentCard.tanim;
          speakTurkish(backText, {
            rate: audioRate,
            onDone: () => {
              if (cancelled) return;
              audioTimerRef.current = window.setTimeout(() => {
                if (cancelled) return;
                if (filteredCards.length > 1) {
                  setCardIndex((prev) => (prev + 1) % filteredCards.length);
                } else {
                  setAudioPlaying(false);
                  setAudioPhase(null);
                }
              }, 1100);
            },
            onError: () => {
              if (!cancelled) {
                setAudioPlaying(false);
                setAudioPhase(null);
              }
            },
          });
        }, 3000);
      },
      onError: () => {
        if (!cancelled) {
          setAudioPlaying(false);
          setAudioPhase(null);
        }
      },
    });

    return () => {
      cancelled = true;
      clearT();
      stopSpeech();
    };
  }, [audioPlaying, currentCard?.id, audioRate, filteredCards.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setIsFlipped(false);
        setCardIndex((prev) =>
          filteredCards.length ? (prev + 1) % filteredCards.length : 0
        );
      } else if (e.key === 'ArrowLeft') {
        setIsFlipped(false);
        setCardIndex((prev) =>
          filteredCards.length
            ? (prev - 1 + filteredCards.length) % filteredCards.length
            : 0
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredCards.length]);

  const learnedCount = portalData.flashcards.filter(
    (c) => state.flashcardStatus[c.id] === 'learned'
  ).length;

  const handleShuffle = () => {
    if (shuffledOrder) {
      setShuffledOrder(null);
      setCardIndex(0);
      setIsFlipped(false);
      return;
    }
    const ids = portalData.flashcards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const goNext = () => {
    if (!filteredCards.length) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const goPrev = () => {
    if (!filteredCards.length) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const markCard = (status: FlashcardStatus) => {
    if (!currentCard) return;
    onSetStatus(currentCard.id, status);
    setIsFlipped(false);
    if (statusFilter === 'review' && status === 'learned') {
      // Filtered list shrinks by 1, keep index within bounds
      setCardIndex((prev) => Math.min(prev, Math.max(0, filteredCards.length - 2)));
    } else if (filteredCards.length > 1) {
      setCardIndex((prev) => (prev + 1) % filteredCards.length);
    }
  };

  const progressPct =
    filteredCards.length > 0
      ? Math.round(((safeIndex + 1) / filteredCards.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Row 1: Calm borderless header + 3 subtle utility icons */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-academic text-xl sm:text-2xl font-bold text-[#1E3A5F] truncate">
            Kavram Kartları
          </h1>
          <span className="text-xs font-medium text-[#686C74] tabular-nums shrink-0">
            {learnedCount}/{portalData.flashcards.length} öğrenildi
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {ttsSupported && filteredCards.length > 0 && (
            <button
              type="button"
              onClick={() => (audioPlaying ? stopAudioFlow() : setAudioPlaying(true))}
              aria-pressed={audioPlaying}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition cursor-pointer ${
                audioPlaying
                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                  : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4] hover:text-[#1E3A5F]'
              }`}
              title={audioPlaying ? 'Kulaklık modunu durdur' : 'Kulaklık sesli oto-akış modu'}
              aria-label={audioPlaying ? 'Kulaklık modunu durdur' : 'Kulaklık sesli oto-akış modu'}
            >
              {audioPlaying ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Headphones className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setShowSearch((v) => !v);
              if (showSearch) setQuery('');
            }}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition cursor-pointer ${
              showSearch || query
                ? 'border-[#1E3A5F] bg-[#EDF1F6] text-[#1E3A5F]'
                : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
            }`}
            title="Kartlarda ara"
            aria-label="Kartlarda ara"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            aria-pressed={Boolean(shuffledOrder)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition cursor-pointer ${
              shuffledOrder
                ? 'border-[#1E3A5F] bg-[#EDF1F6] text-[#1E3A5F]'
                : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4] hover:text-[#1E3A5F]'
            }`}
            title={shuffledOrder ? 'Normal sıraya dön' : 'Kartları karıştır'}
            aria-label={shuffledOrder ? 'Normal sıraya dön' : 'Kartları karıştır'}
          >
            <Shuffle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowDirectory((v) => !v)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition cursor-pointer ${
              showDirectory
                ? 'border-[#1E3A5F] bg-[#EDF1F6] text-[#1E3A5F]'
                : 'border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
            }`}
            title="Kart dizinini aç/kapat"
            aria-label="Kart dizinini aç/kapat"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Headphone Audio Flow Status Bar */}
      {audioPlaying && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2D5B5] bg-[#F6F1E3] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#7A5C1B]">
            <Headphones className="h-3.5 w-3.5 shrink-0" />
            <span>
              {audioPhase === 'front'
                ? 'Kavram okunuyor…'
                : audioPhase === 'pause'
                  ? 'Hatırla… (3 sn sessiz boşluk)'
                  : 'Tanım ve fark okunuyor…'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {([1, 1.2, 1.4] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setAudioRate(r)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums cursor-pointer ${
                  audioRate === r
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-white border border-[#E2D5B5] text-[#7A5C1B]'
                }`}
              >
                {r}x
              </button>
            ))}
            <button
              type="button"
              onClick={stopAudioFlow}
              className="rounded-md border border-[#E2D5B5] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#1A1D21] hover:bg-[#F8F7F4] cursor-pointer"
            >
              Durdur
            </button>
          </div>
        </div>
      )}

      {/* Optional Inline Search (hidden by default) */}
      {showSearch && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686C74]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kavram, kanun veya anahtar kelime ara..."
            className="w-full rounded-xl border border-[#E6E2DA] bg-white py-2.5 pl-9 pr-9 text-sm text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#686C74] hover:text-[#1A1D21] cursor-pointer"
              aria-label="Aramayı temizle"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Row 2: Clean stacked filter strip on narrow widths, never overlapping */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => {
              setSelectedSubject('all');
              setSelectedUnit('all');
            }}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-[#1E3A5F] text-white'
                : 'bg-white border border-[#E6E2DA] text-[#52555A] hover:bg-[#F8F7F4]'
            }`}
          >
            Tümü
          </button>
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSubject(s.id);
                setSelectedUnit('all');
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedSubject === s.id
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-white border border-[#E6E2DA] text-[#52555A] hover:bg-[#F8F7F4]'
              }`}
            >
              {s.shortName}
            </button>
          ))}
        </div>

        <div className="inline-flex self-start sm:self-auto shrink-0 rounded-lg border border-[#E6E2DA] bg-white p-0.5 text-xs font-semibold">
          {(
            [
              ['review', 'Tekrar'],
              ['learned', 'Öğrenildi'],
              ['all', 'Tümü'],
            ] as const
          ).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                statusFilter === val
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-[#52555A] hover:text-[#1A1D21]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Unit / Law sub-filter when a specific subject is selected */}
      {subjectUnits.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedUnit('all')}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
              selectedUnit === 'all'
                ? 'bg-[#EDF1F6] text-[#1E3A5F]'
                : 'text-[#686C74] hover:bg-[#F2EFE9]'
            }`}
          >
            Tüm Üniteler
          </button>
          {subjectUnits.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setSelectedUnit(u.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                selectedUnit === u.id
                  ? 'bg-[#EDF1F6] text-[#1E3A5F]'
                  : 'text-[#686C74] hover:bg-[#F2EFE9]'
              }`}
            >
              {u.title.length > 26 ? `${u.title.slice(0, 24)}…` : u.title}
            </button>
          ))}
        </div>
      )}

      {/* Main Card Stage */}
      {!currentCard ? (
        <div className="rounded-2xl border border-[#E6E2DA] bg-white py-14 px-6 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
          <p className="text-sm font-semibold text-[#1A1D21]">
            {statusFilter === 'review' && !query
              ? 'Bu filtredeki tüm kartları öğrendin!'
              : 'Seçili filtreye uygun kart bulunamadı.'}
          </p>
          {statusFilter === 'review' && !query && (
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="mt-1 inline-flex items-center rounded-lg border border-[#E6E2DA] px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] cursor-pointer"
            >
              Tüm Kartları Göster
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Thin progress bar + single counter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#686C74]">
              <span className="font-semibold text-[#1A1D21] tabular-nums">
                {safeIndex + 1} / {filteredCards.length}
              </span>
              {shuffledOrder && (
                <span className="rounded-full bg-[#EDF1F6] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
                  Karışık
                </span>
              )}
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[#E6E2DA]">
              <div
                className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Clean Calm Card (no nested boxes, no loud gradients) */}
          <div
            onClick={() => setIsFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFlipped((f) => !f);
              }
            }}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX;
              const diff = endX - touchStartX;
              setTouchStartX(null);
              if (Math.abs(diff) > 55) {
                if (diff < 0) goNext();
                else goPrev();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={isFlipped ? 'Kartın ön yüzünü göster' : 'Kartın arka yüzünü göster'}
            className={`relative rounded-2xl border bg-white p-6 sm:p-9 min-h-[310px] sm:min-h-[340px] flex flex-col justify-between shadow-2xs transition cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/25 ${
              isFlipped
                ? 'border-[#E6E2DA] border-t-[3px] border-t-[#9E7B2F]'
                : 'border-[#E6E2DA] hover:border-[#1E3A5F]/35'
            }`}
          >
            {!isFlipped ? (
              /* FRONT: Only 3 clean elements */
              <>
                <div className="flex items-center justify-between text-xs text-[#686C74]">
                  <span className="font-medium">
                    {SUBJECT_MAP[currentCard.ders_id]?.code} •{' '}
                    {getUnitShortLabel(currentCard.ders_id, currentCard.modul_id)}
                  </span>
                  {state.flashcardStatus[currentCard.id] === 'learned' && (
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
                      title="Öğrenildi"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>

                <div className="my-auto py-6 text-center space-y-3">
                  <h2 className="font-academic text-2xl sm:text-3xl font-bold leading-snug text-[#1E3A5F]">
                    {currentCard.kavram}
                  </h2>
                  {currentCard.karistirilan_kavram && (
                    <p className="text-sm text-[#686C74] leading-snug">
                      Karıştırılan:{' '}
                      <span className="font-medium text-[#1A1D21]">
                        {currentCard.karistirilan_kavram}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex justify-end text-[#686C74]/50">
                  <RotateCw className="h-4 w-4" />
                </div>
              </>
            ) : (
              /* BACK: Only 2 clean blocks (Definition + Left-bordered Difference) */
              <div className="flex flex-1 flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="font-academic text-base font-bold text-[#1E3A5F] border-b border-[#E6E2DA] pb-2.5">
                    {currentCard.kavram}
                  </div>
                  <p className="text-[15px] sm:text-base leading-relaxed text-[#1A1D21]">
                    {currentCard.tanim}
                  </p>
                </div>

                {currentCard.farki && (
                  <div className="border-l-[3px] border-[#9E7B2F] pl-3.5 space-y-1">
                    <div className="text-xs font-semibold text-[#7A5C1B]">
                      Farkı — {currentCard.karistirilan_kavram}
                    </div>
                    <p className="text-sm leading-relaxed text-[#52555A]">
                      {currentCard.farki}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Single-row Contextual Action Bar (never wraps awkwardly on mobile) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Önceki kart"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4] hover:text-[#1E3A5F] active:scale-95 transition cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            {!isFlipped ? (
              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="flex-1 h-12 rounded-xl bg-[#1E3A5F] text-sm font-semibold text-white hover:bg-[#162C49] active:scale-[0.99] transition cursor-pointer"
              >
                Cevabı Göster
              </button>
            ) : (
              <div className="grid flex-1 grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => markCard('review')}
                  className="inline-flex items-center justify-center gap-1.5 h-12 rounded-xl border border-[#E2D5B5] bg-[#F6F1E3] text-sm font-semibold text-[#7A5C1B] hover:bg-[#EFE6CE] active:scale-[0.99] transition cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" />
                  Tekrar Et
                </button>
                <button
                  type="button"
                  onClick={() => markCard('learned')}
                  className="inline-flex items-center justify-center gap-1.5 h-12 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:scale-[0.99] transition cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  Öğrendim
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={goNext}
              aria-label="Sonraki kart"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4] hover:text-[#1E3A5F] active:scale-95 transition cursor-pointer"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Hidden-by-default Card Directory (opens only when user taps List icon) */}
      {showDirectory && filteredCards.length > 0 && (
        <div className="rounded-2xl border border-[#E6E2DA] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#1A1D21]">
              Kart Dizini ({filteredCards.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowDirectory(false)}
              className="text-xs font-semibold text-[#686C74] hover:text-[#1E3A5F] cursor-pointer"
            >
              Kapat
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 max-h-72 overflow-y-auto pr-1">
            {filteredCards.map((c, idx) => {
              const active = idx === safeIndex;
              const isLearned = state.flashcardStatus[c.id] === 'learned';
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCardIndex(idx);
                    setIsFlipped(false);
                    setShowDirectory(false);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition cursor-pointer ${
                    active
                      ? 'bg-[#EDF1F6] font-bold text-[#1E3A5F]'
                      : 'text-[#52555A] hover:bg-[#F8F7F4]'
                  }`}
                >
                  <span className="truncate">{c.kavram}</span>
                  {isLearned && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
