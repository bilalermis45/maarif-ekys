import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitCompareArrows,
  RotateCw,
  Search,
  Shuffle,
} from 'lucide-react';
import { MODULE_MAP, portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import type { FlashcardStatus, StudyState, SubjectId } from '../types';

interface FlashcardsViewProps {
  state: StudyState;
  onSetStatus: (cardId: string, status: FlashcardStatus | null) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  state,
  onSetStatus,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'review' | 'learned'>('review');
  const [query, setQuery] = useState<string>('');
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const filteredCards = useMemo(() => {
    const qLower = query.trim().toLocaleLowerCase('tr-TR');
    let list = portalData.flashcards.filter((card) => {
      if (selectedSubject !== 'all' && card.ders_id !== selectedSubject) return false;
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
  }, [selectedSubject, statusFilter, query, state.flashcardStatus, shuffledOrder]);

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [selectedSubject, statusFilter, query]);

  const safeIndex = Math.min(cardIndex, Math.max(0, filteredCards.length - 1));
  const currentCard = filteredCards[safeIndex] ?? null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space' && currentCard) {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && filteredCards.length > 0) {
        setIsFlipped(false);
        setCardIndex((i) => (i + 1) % filteredCards.length);
      } else if (e.key === 'ArrowLeft' && filteredCards.length > 0) {
        setIsFlipped(false);
        setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, filteredCards.length]);

  const handleShuffle = () => {
    const ids = portalData.flashcards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const learnedTotal = Object.values(state.flashcardStatus).filter(
    (s) => s === 'learned'
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-academic text-2xl font-bold text-[#1E3A5F]">
              Karşılaştırmalı Kavram Kartları (Tüm EKYS Dersleri)
            </h1>
            <p className="text-sm text-slate-600">
              Ön yüzde sınav kavramı, arka yüzde resmî kaynak tanımı ve en sık
              karıştırılan kavramla net farkı yer alır.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#EEF2F7] px-3 py-1.5 text-xs font-bold text-[#1E3A5F]">
              {learnedTotal} / {portalData.flashcards.length} Öğrenildi
            </span>
            <button
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Karıştır
            </button>
          </div>
        </div>

        {/* 5-Subject Filter Pills (horizontal swipe on mobile) */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-1 sm:flex-wrap sm:pb-0">
          <button
            onClick={() => setSelectedSubject('all')}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 sm:py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-[#1E3A5F] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tüm Dersler ({portalData.flashcards.length})
          </button>
          {SUBJECTS.map((s) => {
            const count = portalData.flashcards.filter((c) => c.ders_id === s.id).length;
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
                {s.shortName} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kavram, kanun veya fark ara (ör. 4483, SDB3, Lozan)..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'review', label: 'Tekrar Edilecek' },
                { id: 'learned', label: 'Öğrenildi' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!currentCard ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-14 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Seçili filtrelere uygun kavram kartı bulunamadı.
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>
              Kart {safeIndex + 1} / {filteredCards.length}
            </span>
            <span>Çevirmek için karta tıklayın veya Boşluk (Space) tuşuna basın</span>
          </div>

          <div
            className="flip-perspective cursor-pointer select-none"
            onClick={() => setIsFlipped((f) => !f)}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null || filteredCards.length < 2) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX;
              const delta = endX - touchStartX;
              setTouchStartX(null);
              if (Math.abs(delta) > 55) {
                setIsFlipped(false);
                setCardIndex((i) =>
                  delta < 0
                    ? (i + 1) % filteredCards.length
                    : (i - 1 + filteredCards.length) % filteredCards.length
                );
              }
            }}
          >
            <div
              className={`flip-card-inner min-h-[290px] sm:min-h-[340px] ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              <div className="flip-face absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#1E3A5F]/15 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#1E3A5F] px-2.5 py-1 text-xs font-bold text-white">
                    {SUBJECT_MAP[currentCard.ders_id]?.shortName}
                    {MODULE_MAP[currentCard.modul_id]
                      ? ` • M${MODULE_MAP[currentCard.modul_id].no}`
                      : ''}
                  </span>
                  {state.flashcardStatus[currentCard.id] === 'learned' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Öğrenildi
                    </span>
                  )}
                </div>

                <div className="my-auto py-6 text-center space-y-4">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#8E6F10]">
                    EKYS KARŞILAŞTIRMALI KAVRAM
                  </div>
                  <h2 className="font-academic text-2xl sm:text-3xl font-bold text-[#1E3A5F] leading-snug">
                    {currentCard.kavram}
                  </h2>
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs text-slate-600">
                    <GitCompareArrows className="h-3.5 w-3.5 text-[#C9A227]" />
                    Karıştırılan:{' '}
                    <strong className="text-slate-800">
                      {currentCard.karistirilan_kavram}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                  <RotateCw className="h-3.5 w-3.5" />
                  Tanımı ve Farkı Görmek İçin Çevir
                </div>
              </div>

              <div className="flip-face flip-face-back absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#C9A227] bg-white p-5 sm:p-6 shadow-sm overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h3 className="font-academic text-lg font-bold text-[#1E3A5F]">
                      {currentCard.kavram}
                    </h3>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Arka Yüz
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Resmî Kaynak Tanımı
                    </div>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800">
                      {currentCard.tanim}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8D595] bg-[#FBF6E6]/75 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#8E6F10]">
                      <GitCompareArrows className="h-4 w-4" />
                      Karıştırılan Kavramla Farkı ({currentCard.karistirilan_kavram})
                    </div>
                    <p className="text-sm leading-relaxed text-slate-800">
                      {currentCard.farki}
                    </p>
                  </div>
                </div>

                <div className="pt-3 text-center text-xs text-slate-400">
                  Ön yüze dönmek için karta tıklayın
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                setIsFlipped(false);
                setCardIndex(
                  (i) => (i - 1 + filteredCards.length) % filteredCards.length
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Önceki
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onSetStatus(currentCard.id, 'review');
                  setIsFlipped(false);
                  if (filteredCards.length > 1) {
                    setCardIndex((i) => (i + 1) % filteredCards.length);
                  }
                }}
                className={`rounded-lg border px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  state.flashcardStatus[currentCard.id] === 'review'
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50/50'
                }`}
              >
                Tekrar Et
              </button>
              <button
                onClick={() => {
                  onSetStatus(currentCard.id, 'learned');
                  setIsFlipped(false);
                  if (filteredCards.length > 1) {
                    setCardIndex((i) => (i + 1) % filteredCards.length);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  state.flashcardStatus[currentCard.id] === 'learned'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Öğrendim
              </button>
            </div>

            <button
              onClick={() => {
                setIsFlipped(false);
                setCardIndex((i) => (i + 1) % filteredCards.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Sonraki
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {filteredCards.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Hızlı Kart Dizini ({filteredCards.length} kart)
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCards.map((c, idx) => {
              const isLearned = state.flashcardStatus[c.id] === 'learned';
              const isActive = idx === safeIndex;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setCardIndex(idx);
                    setIsFlipped(false);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${
                    isActive
                      ? 'border-[#1E3A5F] bg-[#EEF2F7] font-bold text-[#1E3A5F]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">
                    {SUBJECT_MAP[c.ders_id]?.code} • {c.kavram}
                  </span>
                  {isLearned && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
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
