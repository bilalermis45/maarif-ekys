import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  GitCompareArrows,
  Layers,
  PenLine,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import { CLOZE_ITEMS, TRUE_FALSE_ITEMS } from '../data/activitiesData';
import { portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import type { EnrichedFlashcard, FlashcardStatus, StudyState, SubjectId } from '../types';
import { FlashcardsView } from './FlashcardsView';
import { QuickReflexModal } from './QuickReflexModal';

interface ActivitiesViewProps {
  state: StudyState;
  onSetFlashcardStatus: (cardId: string, status: FlashcardStatus | null) => void;
}

type ActivityMode = 'hub' | 'flashcards' | 'pairs' | 'true-false' | 'cloze';
type TrueFalseItem = (typeof TRUE_FALSE_ITEMS)[number];
type ClozeItem = (typeof CLOZE_ITEMS)[number];

interface PairRoundItem {
  id: string;
  ders_id: SubjectId;
  tag: string;
  prompt: string;
  options: [string, string];
  correctIndex: 0 | 1;
  correctLabel: string;
  otherLabel: string;
  explanation: string;
}

interface ClozeRoundItem {
  item: ClozeItem;
  options: string[];
}

interface WrongSummaryItem {
  id: string;
  label: string;
  note: string;
}

const ROUND_SIZE = 10;

function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function maskConceptNames(text: string, concepts: string[]): string {
  let result = text;
  const terms: string[] = [];

  for (const raw of concepts) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    terms.push(trimmed);
    const withoutParen = trimmed.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (withoutParen && withoutParen !== trimmed && withoutParen.length >= 4) {
      terms.push(withoutParen);
    }
  }

  terms.sort((a, b) => b.length - a.length);

  for (const term of terms) {
    if (term.length < 3) continue;
    const pattern = new RegExp(`${escapeRegExp(term)}(?:['’][a-zçğıöşüA-ZÇĞİÖŞÜ]+)?`, 'gi');
    result = result.replace(pattern, '______');
  }

  return result;
}

function getUnitTag(dersId: SubjectId, modulId: string): string {
  const subj = SUBJECT_MAP[dersId];
  const unit = subj?.units.find((u) => u.id === modulId);
  if (!unit) return subj?.shortName ?? modulId;
  return unit.title.length > 36 ? `${unit.title.slice(0, 34)}…` : unit.title;
}

function buildPairRound(cards: EnrichedFlashcard[]): PairRoundItem[] {
  const eligible = cards.filter(
    (c) =>
      c.kavram.trim().length > 0 &&
      c.karistirilan_kavram.trim().length > 0 &&
      (c.tanim.trim().length > 0 || c.farki.trim().length > 0)
  );

  const selected = fisherYatesShuffle(eligible).slice(0, ROUND_SIZE);

  return selected.map((card) => {
    const swap = Math.random() < 0.5;
    const options: [string, string] = swap
      ? [card.karistirilan_kavram, card.kavram]
      : [card.kavram, card.karistirilan_kavram];
    const correctIndex: 0 | 1 = swap ? 1 : 0;

    const baseText = card.tanim.trim() || card.farki.trim();
    const maskedPrompt = maskConceptNames(baseText, [
      card.kavram,
      card.karistirilan_kavram,
    ]);

    return {
      id: card.id,
      ders_id: card.ders_id,
      tag: getUnitTag(card.ders_id, card.modul_id),
      prompt: maskedPrompt,
      options,
      correctIndex,
      correctLabel: card.kavram,
      otherLabel: card.karistirilan_kavram,
      explanation: card.farki.trim() || card.tanim.trim(),
    };
  });
}

function buildTrueFalseRound(items: readonly TrueFalseItem[]): TrueFalseItem[] {
  return fisherYatesShuffle(items).slice(0, ROUND_SIZE);
}

function buildClozeRound(items: readonly ClozeItem[]): ClozeRoundItem[] {
  return fisherYatesShuffle(items)
    .slice(0, ROUND_SIZE)
    .map((item) => ({
      item,
      options: fisherYatesShuffle([item.answer, ...item.distractors]),
    }));
}

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({
  state,
  onSetFlashcardStatus,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [mode, setMode] = useState<ActivityMode>('hub');
  const [reflexOpen, setReflexOpen] = useState<boolean>(false);

  // Active round states
  const [pairRound, setPairRound] = useState<PairRoundItem[]>([]);
  const [tfRound, setTfRound] = useState<TrueFalseItem[]>([]);
  const [clozeRound, setClozeRound] = useState<ClozeRoundItem[]>([]);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [answered, setAnswered] = useState<boolean>(false);
  const [selectedPairIdx, setSelectedPairIdx] = useState<0 | 1 | null>(null);
  const [selectedTfAnswer, setSelectedTfAnswer] = useState<boolean | null>(null);
  const [selectedClozeAnswer, setSelectedClozeAnswer] = useState<string | null>(null);

  const [correctCount, setCorrectCount] = useState<number>(0);
  const [wrongItems, setWrongItems] = useState<WrongSummaryItem[]>([]);
  const [roundFinished, setRoundFinished] = useState<boolean>(false);

  // Filtered pools based on selectedSubject
  const filteredFlashcards = useMemo(
    () =>
      selectedSubject === 'all'
        ? portalData.flashcards
        : portalData.flashcards.filter((c) => c.ders_id === selectedSubject),
    [selectedSubject]
  );

  const learnedFlashcardsCount = useMemo(
    () =>
      filteredFlashcards.filter((c) => state.flashcardStatus[c.id] === 'learned').length,
    [filteredFlashcards, state.flashcardStatus]
  );

  const pairPool = useMemo(
    () =>
      filteredFlashcards.filter(
        (c) => c.kavram.trim().length > 0 && c.karistirilan_kavram.trim().length > 0
      ),
    [filteredFlashcards]
  );

  const tfPool = useMemo(
    () =>
      selectedSubject === 'all'
        ? TRUE_FALSE_ITEMS
        : TRUE_FALSE_ITEMS.filter((item) => item.ders_id === selectedSubject),
    [selectedSubject]
  );

  const clozePool = useMemo(
    () =>
      selectedSubject === 'all'
        ? CLOZE_ITEMS
        : CLOZE_ITEMS.filter((item) => item.ders_id === selectedSubject),
    [selectedSubject]
  );

  const activeFilterLabel =
    selectedSubject === 'all'
      ? 'Karışık'
      : SUBJECT_MAP[selectedSubject]?.shortName ?? 'Seçili Ders';

  const resetRoundProgress = () => {
    setStepIndex(0);
    setAnswered(false);
    setSelectedPairIdx(null);
    setSelectedTfAnswer(null);
    setSelectedClozeAnswer(null);
    setCorrectCount(0);
    setWrongItems([]);
    setRoundFinished(false);
  };

  const startPairsRound = () => {
    const items = buildPairRound(filteredFlashcards);
    setPairRound(items);
    resetRoundProgress();
    setMode('pairs');
  };

  const startTrueFalseRound = () => {
    const items = buildTrueFalseRound(tfPool);
    setTfRound(items);
    resetRoundProgress();
    setMode('true-false');
  };

  const startClozeRound = () => {
    const items = buildClozeRound(clozePool);
    setClozeRound(items);
    resetRoundProgress();
    setMode('cloze');
  };

  const returnToHub = () => {
    setMode('hub');
    resetRoundProgress();
  };

  const startNewCurrentRound = () => {
    if (mode === 'pairs') startPairsRound();
    else if (mode === 'true-false') startTrueFalseRound();
    else if (mode === 'cloze') startClozeRound();
  };

  // --- FLASHCARDS FULL STAGE ---
  if (mode === 'flashcards') {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-3">
          <button
            type="button"
            onClick={returnToHub}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Etkinliklere Dön
          </button>
          <span className="text-xs font-medium text-[#686C74]">Kavram Kartları</span>
        </div>

        <FlashcardsView state={state} onSetStatus={onSetFlashcardStatus} />
      </div>
    );
  }

  // --- ACTIVE ROUND STAGE (PAIRS / TRUE-FALSE / CLOZE) ---
  if (mode === 'pairs' || mode === 'true-false' || mode === 'cloze') {
    const roundTitle =
      mode === 'pairs'
        ? 'Karıştırılan İkililer'
        : mode === 'true-false'
          ? 'Doğru / Yanlış'
          : 'Boşluk Doldurma';

    const totalItems =
      mode === 'pairs'
        ? pairRound.length
        : mode === 'true-false'
          ? tfRound.length
          : clozeRound.length;

    const handleNext = () => {
      if (stepIndex + 1 >= totalItems) {
        setRoundFinished(true);
        return;
      }
      setStepIndex((prev) => prev + 1);
      setAnswered(false);
      setSelectedPairIdx(null);
      setSelectedTfAnswer(null);
      setSelectedClozeAnswer(null);
    };

    const handleSelectPair = (choiceIdx: 0 | 1) => {
      if (answered) return;
      const current = pairRound[stepIndex];
      if (!current) return;
      setSelectedPairIdx(choiceIdx);
      setAnswered(true);
      if (choiceIdx === current.correctIndex) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongItems((prev) => [
          ...prev,
          {
            id: current.id,
            label: `${current.correctLabel} ≠ ${current.otherLabel}`,
            note: current.explanation,
          },
        ]);
      }
    };

    const handleSelectTf = (choice: boolean) => {
      if (answered) return;
      const current = tfRound[stepIndex];
      if (!current) return;
      setSelectedTfAnswer(choice);
      setAnswered(true);
      if (choice === current.isTrue) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongItems((prev) => [
          ...prev,
          {
            id: current.id,
            label: `${current.tag} (${current.isTrue ? 'Doğru' : 'Yanlış'})`,
            note: current.explanation,
          },
        ]);
      }
    };

    const handleSelectCloze = (choice: string) => {
      if (answered) return;
      const current = clozeRound[stepIndex];
      if (!current) return;
      setSelectedClozeAnswer(choice);
      setAnswered(true);
      if (choice === current.item.answer) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongItems((prev) => [
          ...prev,
          {
            id: current.item.id,
            label: `${current.item.tag} — Doğru: ${current.item.answer}`,
            note: current.item.explanation,
          },
        ]);
      }
    };

    // Empty pool fallback
    if (totalItems === 0) {
      return (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-3">
            <button
              type="button"
              onClick={returnToHub}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Etkinliklere Dön
            </button>
            <span className="text-xs font-medium text-[#686C74]">
              {roundTitle} · {activeFilterLabel}
            </span>
          </div>

          <div className="rounded-2xl border border-[#E6E2DA] bg-white p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-[#1A1D21]">
              Seçili derste bu etkinlik için henüz madde bulunmuyor.
            </p>
            <button
              type="button"
              onClick={returnToHub}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
            >
              Etkinliklere Dön
            </button>
          </div>
        </div>
      );
    }

    // End-of-round summary screen
    if (roundFinished) {
      const wrongCount = totalItems - correctCount;
      const accuracy = Math.round((correctCount / totalItems) * 100);

      return (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-3">
            <button
              type="button"
              onClick={returnToHub}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Etkinliklere Dön
            </button>
            <span className="text-xs font-medium text-[#686C74]">
              {roundTitle} · {activeFilterLabel}
            </span>
          </div>

          <div className="rounded-2xl border border-[#E6E2DA] bg-white p-6 sm:p-7 space-y-6">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9E7B2F]">
                Tur Tamamlandı
              </div>
              <h2 className="font-academic text-xl sm:text-2xl font-bold text-[#1E3A5F]">
                {roundTitle} Özeti
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5 text-center">
                <div className="text-xs font-medium text-[#686C74]">Doğru</div>
                <div className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {correctCount}
                </div>
              </div>
              <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5 text-center">
                <div className="text-xs font-medium text-[#686C74]">Yanlış</div>
                <div className="mt-1 text-2xl font-bold text-rose-700 tabular-nums">
                  {wrongCount}
                </div>
              </div>
              <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5 text-center">
                <div className="text-xs font-medium text-[#686C74]">Başarı</div>
                <div className="mt-1 text-2xl font-bold text-[#1E3A5F] tabular-nums">
                  %{accuracy}
                </div>
              </div>
            </div>

            {wrongItems.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#52555A]">
                  Yanlış Yapılan Maddeler ({wrongItems.length})
                </h3>
                <div className="space-y-2.5">
                  {wrongItems.map((item) => (
                    <div
                      key={item.id}
                      className="border-l-[3px] border-[#9E7B2F] bg-[#FAF9F6] py-2 pl-3.5 pr-3 rounded-r-lg"
                    >
                      <div className="text-xs font-semibold text-[#1A1D21]">
                        {item.label}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#52555A] line-clamp-2">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="border-l-[3px] border-[#9E7B2F] bg-[#FAF9F6] py-2.5 pl-3.5 pr-3 rounded-r-lg text-sm text-[#1A1D21]">
                Bu turda tüm maddeleri doğru yanıtladın.
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={startNewCurrentRound}
                className="flex-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Yeni 10&apos;lu Tur
              </button>
              <button
                type="button"
                onClick={returnToHub}
                className="flex-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E6E2DA] bg-white px-5 text-sm font-semibold text-[#1A1D21] hover:bg-[#F8F7F4] transition cursor-pointer"
              >
                Etkinliklere Dön
              </button>
            </div>
          </div>
        </div>
      );
    }

    const progressPct = Math.round(((stepIndex + 1) / totalItems) * 100);
    const isLastStep = stepIndex + 1 >= totalItems;

    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={returnToHub}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Etkinliklere Dön
          </button>

          <div className="flex items-center gap-2 text-xs text-[#686C74]">
            <span className="font-medium text-[#52555A]">{roundTitle}</span>
            <span>·</span>
            <span className="rounded-full bg-[#EDF1F6] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
              {activeFilterLabel}
            </span>
          </div>
        </div>

        {/* Progress strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1A1D21] tabular-nums">
              {stepIndex + 1} / {totalItems}
            </span>
            <span className="text-[#686C74] tabular-nums">
              Doğru: <strong className="text-[#1A1D21]">{correctCount}</strong>
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#E6E2DA]">
            <div
              className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* PAIRS MODE */}
        {mode === 'pairs' && pairRound[stepIndex] && (() => {
          const current = pairRound[stepIndex];
          const isCorrect = answered && selectedPairIdx === current.correctIndex;

          return (
            <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-7 space-y-6">
              <div className="flex items-center justify-between gap-2 text-xs text-[#686C74]">
                <span className="font-semibold text-[#1E3A5F]">
                  {SUBJECT_MAP[current.ders_id]?.code} · {current.tag}
                </span>
                <span className="text-[11px] font-medium">Hangi kavrama ait?</span>
              </div>

              <p className="text-[15px] sm:text-base leading-relaxed text-[#1A1D21]">
                {current.prompt}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {current.options.map((label, idx) => {
                  const choiceIdx = idx as 0 | 1;
                  const isChosen = selectedPairIdx === choiceIdx;
                  const isRightOption = current.correctIndex === choiceIdx;

                  let btnStyle =
                    'border-[#E6E2DA] bg-white text-[#1A1D21] hover:border-[#1E3A5F] hover:bg-[#F8F7F4]';
                  if (answered) {
                    if (isRightOption) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                    } else if (isChosen) {
                      btnStyle =
                        'border-rose-400 bg-rose-50 text-rose-900 font-semibold';
                    } else {
                      btnStyle = 'border-[#E6E2DA] bg-[#FAF9F6] text-[#686C74] opacity-70';
                    }
                  }

                  return (
                    <button
                      key={`${current.id}-${idx}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectPair(choiceIdx)}
                      className={`inline-flex min-h-12 items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition ${
                        answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                      } ${btnStyle}`}
                    >
                      <span className="leading-snug">{label}</span>
                      {answered && isRightOption && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {answered && isChosen && !isRightOption && (
                        <X className="h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="space-y-4 pt-1">
                  <div className="border-l-[3px] border-[#9E7B2F] pl-3.5 space-y-1">
                    <div
                      className={`text-xs font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? 'Doğru' : `Yanlış — Doğru kavram: ${current.correctLabel}`}
                    </div>
                    <p className="text-sm leading-relaxed text-[#52555A]">
                      {current.explanation}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
                    >
                      {isLastStep ? 'Özeti Gör' : 'Sonraki'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* TRUE / FALSE MODE */}
        {mode === 'true-false' && tfRound[stepIndex] && (() => {
          const current = tfRound[stepIndex];
          const isCorrect = answered && selectedTfAnswer === current.isTrue;

          const getTfStyle = (btnValue: boolean) => {
            if (!answered) {
              return 'border-[#E6E2DA] bg-white text-[#1A1D21] hover:border-[#1E3A5F] hover:bg-[#F8F7F4]';
            }
            if (current.isTrue === btnValue) {
              return 'border-emerald-500 bg-emerald-50 text-emerald-900';
            }
            if (selectedTfAnswer === btnValue) {
              return 'border-rose-400 bg-rose-50 text-rose-900';
            }
            return 'border-[#E6E2DA] bg-[#FAF9F6] text-[#686C74] opacity-70';
          };

          return (
            <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-7 space-y-6">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E2DA] bg-[#F8F7F4] px-2.5 py-0.5 font-semibold text-[#1E3A5F]">
                  {SUBJECT_MAP[current.ders_id]?.code} · {current.tag}
                </span>
                <span className="text-[11px] font-medium text-[#686C74]">
                  Sınav Tuzağı
                </span>
              </div>

              <p className="font-academic text-lg sm:text-xl font-semibold leading-relaxed text-[#1A1D21]">
                {current.statement}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectTf(false)}
                  className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                    answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  } ${getTfStyle(false)}`}
                >
                  <X className="h-4 w-4" />
                  Yanlış
                </button>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectTf(true)}
                  className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                    answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  } ${getTfStyle(true)}`}
                >
                  <Check className="h-4 w-4" />
                  Doğru
                </button>
              </div>

              {answered && (
                <div className="space-y-4 pt-1">
                  <div className="border-l-[3px] border-[#9E7B2F] pl-3.5 space-y-1">
                    <div
                      className={`text-xs font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect
                        ? 'Doğru'
                        : `Yanlış — Bu yargı ${current.isTrue ? 'doğrudur' : 'yanlıştır'}`}
                    </div>
                    <p className="text-sm leading-relaxed text-[#52555A]">
                      {current.explanation}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
                    >
                      {isLastStep ? 'Özeti Gör' : 'Sonraki'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* CLOZE (TAP-TO-FILL) MODE */}
        {mode === 'cloze' && clozeRound[stepIndex] && (() => {
          const { item, options } = clozeRound[stepIndex];
          const isCorrect = answered && selectedClozeAnswer === item.answer;

          return (
            <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-7 space-y-6">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E2DA] bg-[#F8F7F4] px-2.5 py-0.5 font-semibold text-[#1E3A5F]">
                  {SUBJECT_MAP[item.ders_id]?.code} · {item.tag}
                </span>
                <span className="text-[11px] font-medium text-[#686C74]">
                  Tıkla-Doldur
                </span>
              </div>

              <p className="text-base sm:text-lg leading-loose text-[#1A1D21]">
                <span>{item.before}</span>
                {!answered ? (
                  <span className="mx-1 inline-block min-w-[96px] border-b-2 border-[#1E3A5F] px-2 text-center font-semibold text-[#686C74]">
                    ______
                  </span>
                ) : isCorrect ? (
                  <span className="mx-1 inline-block rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
                    {selectedClozeAnswer}
                  </span>
                ) : (
                  <span className="mx-1 inline-flex flex-wrap items-center gap-1.5 align-baseline">
                    <span className="rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 line-through">
                      {selectedClozeAnswer}
                    </span>
                    <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                      {item.answer}
                    </span>
                  </span>
                )}
                <span>{item.after}</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options.map((opt) => {
                  const isChosen = selectedClozeAnswer === opt;
                  const isRight = opt === item.answer;

                  let chipStyle =
                    'border-[#E6E2DA] bg-white text-[#1A1D21] hover:border-[#1E3A5F] hover:bg-[#F8F7F4]';
                  if (answered) {
                    if (isRight) {
                      chipStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    } else if (isChosen) {
                      chipStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                    } else {
                      chipStyle = 'border-[#E6E2DA] bg-[#FAF9F6] text-[#686C74] opacity-70';
                    }
                  }

                  return (
                    <button
                      key={`${item.id}-${opt}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectCloze(opt)}
                      className={`inline-flex min-h-12 items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition ${
                        answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                      } ${chipStyle}`}
                    >
                      <span className="leading-snug">{opt}</span>
                      {answered && isRight && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {answered && isChosen && !isRight && (
                        <X className="h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="space-y-4 pt-1">
                  <div className="border-l-[3px] border-[#9E7B2F] pl-3.5 space-y-1">
                    <div
                      className={`text-xs font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? 'Doğru' : `Yanlış — Doğru ifade: ${item.answer}`}
                    </div>
                    <p className="text-sm leading-relaxed text-[#52555A]">
                      {item.explanation}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
                    >
                      {isLastStep ? 'Özeti Gör' : 'Sonraki'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>
    );
  }

  // --- HUB SCREEN ---
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="font-academic text-xl sm:text-2xl font-bold text-[#1E3A5F]">
          Etkinlikler
        </h1>
        <p className="text-sm text-[#52555A]">
          Ders bazlı veya karışık 2–3 dakikalık aktif hatırlama ve sınav tuzağı antrenmanları.
        </p>
      </div>

      {/* Subject Filter Pill Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            selectedSubject === 'all'
              ? 'bg-[#1E3A5F] text-white'
              : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
          }`}
        >
          Tümü (Karışık)
        </button>
        {SUBJECTS.map((subject) => (
          <button
            key={subject.id}
            type="button"
            onClick={() => setSelectedSubject(subject.id)}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedSubject === subject.id
                ? 'bg-[#1E3A5F] text-white'
                : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
            }`}
          >
            {subject.shortName}
          </button>
        ))}
      </div>

      {/* 4 Clean Activity Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* 1. Kavram Kartları */}
        <button
          type="button"
          onClick={() => setMode('flashcards')}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E2DA] bg-white p-5 text-left transition hover:border-[#1E3A5F]/45 hover:shadow-xs cursor-pointer"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF1F6] text-[#1E3A5F]">
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-[#686C74] tabular-nums">
                {learnedFlashcardsCount}/{filteredFlashcards.length} öğrenildi
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="font-academic text-base font-bold text-[#1A1D21] group-hover:text-[#1E3A5F] transition">
                Kavram Kartları
              </h2>
              <p className="text-xs leading-relaxed text-[#52555A]">
                Temel kavramlar, kanun maddeleri ve karıştırılan terimler için çift yüzlü tekrar.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#E6E2DA]/70 pt-3 text-xs font-semibold text-[#1E3A5F]">
            <span className="tabular-nums">{filteredFlashcards.length} kart</span>
            <span className="inline-flex items-center gap-1">
              Aç
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </button>

        {/* 2. Karıştırılan İkililer */}
        <button
          type="button"
          onClick={startPairsRound}
          disabled={pairPool.length === 0}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E2DA] bg-white p-5 text-left transition hover:border-[#1E3A5F]/45 hover:shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF1F6] text-[#1E3A5F]">
                <GitCompareArrows className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-[#686C74] tabular-nums">
                {Math.min(ROUND_SIZE, pairPool.length)}&apos;lu tur
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="font-academic text-base font-bold text-[#1A1D21] group-hover:text-[#1E3A5F] transition">
                Karıştırılan İkililer
              </h2>
              <p className="text-xs leading-relaxed text-[#52555A]">
                Birbirine yakın iki kavramı tanımdan ayırt et, tek satırda farkını pekiştir.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#E6E2DA]/70 pt-3 text-xs font-semibold text-[#1E3A5F]">
            <span className="tabular-nums">{pairPool.length} ikili havuzu</span>
            <span className="inline-flex items-center gap-1">
              Başla
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </button>

        {/* 3. Doğru / Yanlış */}
        <button
          type="button"
          onClick={startTrueFalseRound}
          disabled={tfPool.length === 0}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E2DA] bg-white p-5 text-left transition hover:border-[#1E3A5F]/45 hover:shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF1F6] text-[#1E3A5F]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-[#686C74] tabular-nums">
                {Math.min(ROUND_SIZE, tfPool.length)}&apos;lu tur
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="font-academic text-base font-bold text-[#1A1D21] group-hover:text-[#1E3A5F] transition">
                Doğru / Yanlış
              </h2>
              <p className="text-xs leading-relaxed text-[#52555A]">
                Sınav tuzakları, kesin yargılar ve mevzuat istisnalarını hızlıca sına.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#E6E2DA]/70 pt-3 text-xs font-semibold text-[#1E3A5F]">
            <span className="tabular-nums">{tfPool.length} yargı</span>
            <span className="inline-flex items-center gap-1">
              Başla
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </button>

        {/* 4. Boşluk Doldurma */}
        <button
          type="button"
          onClick={startClozeRound}
          disabled={clozePool.length === 0}
          className="group flex flex-col justify-between rounded-2xl border border-[#E6E2DA] bg-white p-5 text-left transition hover:border-[#1E3A5F]/45 hover:shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF1F6] text-[#1E3A5F]">
                <PenLine className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-[#686C74] tabular-nums">
                {Math.min(ROUND_SIZE, clozePool.length)}&apos;lu tur
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="font-academic text-base font-bold text-[#1A1D21] group-hover:text-[#1E3A5F] transition">
                Boşluk Doldurma
              </h2>
              <p className="text-xs leading-relaxed text-[#52555A]">
                Kritik süre, yetki ve kavramları klavyesiz tıkla-doldur çipleriyle tamamla.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#E6E2DA]/70 pt-3 text-xs font-semibold text-[#1E3A5F]">
            <span className="tabular-nums">{clozePool.length} cümle</span>
            <span className="inline-flex items-center gap-1">
              Başla
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </button>
      </div>

      {/* Bottom Horizontal Bar: 2 Dakikalık Hızlı Refleks */}
      <button
        type="button"
        onClick={() => setReflexOpen(true)}
        className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#E6E2DA] bg-white px-5 py-4 text-left transition hover:border-[#9E7B2F]/60 hover:shadow-xs cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F1E3] text-[#9E7B2F]">
            <Zap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-academic text-sm sm:text-base font-bold text-[#1A1D21] group-hover:text-[#1E3A5F] transition">
              2 Dakikalık Hızlı Refleks
            </div>
            <p className="text-xs text-[#686C74] truncate">
              Süre, oran, yetki ve kronoloji sorularında zamana karşı hızlı hatırlama.
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2D5B5] bg-[#F6F1E3] px-3 py-1.5 text-xs font-semibold text-[#7A5C1B] group-hover:bg-[#EFE6CE] transition">
          Başlat
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </button>

      <QuickReflexModal open={reflexOpen} onClose={() => setReflexOpen(false)} />
    </div>
  );
};
