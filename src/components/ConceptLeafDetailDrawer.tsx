import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  KeyRound,
  Layers,
  Lightbulb,
  Loader2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { requestAiExplain } from '../api/aiClient';
import { portalData, SUBJECT_MAP } from '../data/dataLoader';
import type {
  ConceptMapBranch,
  ConceptMapLeaf,
  VisualConceptMap,
} from '../data/lessonConceptMaps';
import { isTtsSupported, speakTurkish, stopSpeech } from '../lib/tts';
import type {
  AiExplainPayload,
  EnrichedFlashcard,
  EnrichedQuestion,
  LessonKeyPoint,
  OptionKey,
} from '../types';

export interface SelectedConceptLeaf {
  map: VisualConceptMap;
  branch: ConceptMapBranch;
  leaf: ConceptMapLeaf;
  leafIndex: number;
}

interface ConceptLeafDetailDrawerProps {
  selection: SelectedConceptLeaf | null;
  onClose: () => void;
  onSelectLeaf: (next: SelectedConceptLeaf) => void;
}

const STOPWORDS = new Set([
  've',
  'veya',
  'ile',
  'icin',
  'için',
  'olan',
  'olarak',
  'gore',
  'göre',
  'kadar',
  'daha',
  'gibi',
  'bir',
  'bu',
  'su',
  'şu',
  'her',
  'tum',
  'tüm',
  'en',
  'de',
  'da',
  'ki',
  'mi',
  'mu',
  'mı',
  'mü',
  'ile',
  'ise',
  'ancak',
  'fakat',
  'ama',
  'hem',
  'ya',
  'ne',
  'karsi',
  'karşı',
  'uzere',
  'üzere',
  'sonra',
  'once',
  'önce',
  'icinde',
  'içinde',
  'tarafindan',
  'tarafından',
  'edilir',
  'olur',
  'verilir',
  'yapilir',
  'yapılır',
  'kanun',
  'madde',
  'genel',
  'temel',
  'ozet',
  'özet',
]);

function normalizeTr(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[’'"`.,;:!?()[\]{}/\\–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractKeywords(text: string): string[] {
  const words = normalizeTr(text).split(' ');
  const out: string[] = [];
  const seen = new Set<string>();
  for (const w of words) {
    if (w.length < 3 || STOPWORDS.has(w)) continue;
    if (!seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
  }
  return out;
}

function scoreOverlap(haystack: string, primaryKeys: string[], secondaryKeys: string[]): number {
  const norm = normalizeTr(haystack);
  if (!norm) return 0;
  let score = 0;
  for (const k of primaryKeys) {
    if (norm.includes(k)) score += k.length >= 6 ? 4 : 3;
  }
  for (const k of secondaryKeys) {
    if (norm.includes(k)) score += 1;
  }
  return score;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

export const ConceptLeafDetailDrawer: React.FC<ConceptLeafDetailDrawerProps> = ({
  selection,
  onClose,
  onSelectLeaf,
}) => {
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [aiCache, setAiCache] = useState<Record<string, AiExplainPayload>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const selectionKey = selection
    ? `${selection.map.id}::${selection.branch.id}::${selection.leafIndex}`
    : '';

  useEffect(() => {
    if (!selection) return;
    setAiError(null);
    setAiLoading(false);
    stopSpeech();
    setIsSpeaking(false);
  }, [selectionKey]);

  useEffect(() => {
    if (!selection) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopSpeech();
    };
  }, [selection, onClose]);

  const enriched = useMemo(() => {
    if (!selection) return null;
    const { map, branch, leaf } = selection;

    const lesson = portalData.lessons.find((l) => l.id === map.lessonId) ?? null;
    const primaryKeys = extractKeywords(`${leaf.label} ${leaf.badge || ''}`);
    const secondaryKeys = extractKeywords(`${leaf.detail || ''} ${branch.title} ${map.rootTitle}`);

    // 1. Matching lesson key points
    let matchedKeyPoints: LessonKeyPoint[] = [];
    if (lesson) {
      const scored = lesson.kilit_maddeler
        .map((kp) => ({
          kp,
          score: scoreOverlap(
            `${kp.baslik} ${kp.icerik} ${kp.kodlama?.kod || ''} ${kp.kodlama?.acilim || ''}`,
            primaryKeys,
            secondaryKeys
          ),
        }))
        .filter((x) => x.score >= 3)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      matchedKeyPoints = scored.map((x) => x.kp);
    }

    // 2. Matching flashcards (prioritize same subject)
    const matchedCards: EnrichedFlashcard[] = portalData.flashcards
      .map((card) => {
        const base = scoreOverlap(
          `${card.kavram} ${card.tanim} ${card.karistirilan_kavram} ${card.farki}`,
          primaryKeys,
          secondaryKeys
        );
        const subjectBonus = card.ders_id === map.subjectId ? 3 : 0;
        return { card, score: base > 0 ? base + subjectBonus : 0 };
      })
      .filter((x) => x.score >= 6)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((x) => x.card);

    // 3. Matching ÖSYM questions (prioritize same subject & unit)
    const matchedQuestions: EnrichedQuestion[] = portalData.allQuestions
      .map((q) => {
        const base = scoreOverlap(
          `${q.soru_metni} ${q.aciklama} ${q.kazanim} ${(q.ilgili_kavramlar || []).join(' ')}`,
          primaryKeys,
          secondaryKeys
        );
        if (base < 4) return { q, score: 0 };
        const subjectBonus = q.ders_id === map.subjectId ? 4 : 0;
        const unitBonus = lesson && q.modul_id === lesson.unit_id ? 3 : 0;
        return { q, score: base + subjectBonus + unitBonus };
      })
      .filter((x) => x.score >= 8)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((x) => x.q);

    return {
      lesson,
      matchedKeyPoints,
      matchedCards,
      matchedQuestions,
    };
  }, [selection]);

  if (!selection || !enriched) return null;

  const { map, branch, leaf, leafIndex } = selection;
  const subjectName = SUBJECT_MAP[map.subjectId]?.shortName ?? map.subjectId;
  const totalLeaves = branch.leaves.length;
  const aiData = aiCache[selectionKey];

  const handlePrev = () => {
    if (leafIndex <= 0) return;
    onSelectLeaf({
      map,
      branch,
      leaf: branch.leaves[leafIndex - 1],
      leafIndex: leafIndex - 1,
    });
  };

  const handleNext = () => {
    if (leafIndex >= totalLeaves - 1) return;
    onSelectLeaf({
      map,
      branch,
      leaf: branch.leaves[leafIndex + 1],
      leafIndex: leafIndex + 1,
    });
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const textParts = [
      `${map.rootTitle}. ${branch.title}. ${leaf.label}.`,
      leaf.detail || '',
      branch.tip ? `Önemli not: ${branch.tip}` : '',
      map.examTrap ? `Sınav tuzağı: ${map.examTrap}` : '',
    ].filter(Boolean);
    setIsSpeaking(true);
    speakTurkish(textParts.join(' '), {
      rate: 1.05,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleAskAi = async () => {
    if (aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await requestAiExplain({
        subjectId: map.subjectId,
        unitId: enriched.lesson?.unit_id || map.lessonId,
        topicTitle: `${map.rootTitle} — ${branch.title}: ${leaf.label}`,
        conceptSummary: `${leaf.label}${leaf.badge ? ` (${leaf.badge})` : ''}: ${leaf.detail || ''}. ${
          branch.tip ? `Not: ${branch.tip}.` : ''
        } ${map.examTrap ? `Sınav tuzağı: ${map.examTrap}` : ''}`,
        mode: 'simple',
        userConfusion: `Kavram haritasındaki "${leaf.label}" maddesini gerçek okul/idare örneği ve ÖSYM sınav çeldiricileriyle net şekilde açıkla.`,
      });
      setAiCache((prev) => ({ ...prev, [selectionKey]: res.data }));
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'AI açıklaması şu an alınamadı. Sistem ayarlarından Gemini anahtarınızı kontrol edin.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="drawer-backdrop fixed inset-0 z-[70] flex items-end md:items-stretch md:justify-end bg-slate-900/40 backdrop-blur-[1.5px]"
      onClick={() => {
        stopSpeech();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${leaf.label} detay penceresi`}
    >
      {/* Desktop: Right slide-over drawer | Mobile: Bottom sheet */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="drawer-panel w-full md:max-w-lg max-h-[88vh] md:max-h-none md:h-full bg-[#F8F7F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-t-3xl md:rounded-t-none md:rounded-l-2xl shadow-2xl border-t md:border-t-0 md:border-l border-[#E6E2DA] dark:border-slate-800 flex flex-col overflow-hidden"
      >
        {/* Mobile drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden bg-white dark:bg-slate-900">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sticky Drawer Header */}
        <div className="bg-white dark:bg-slate-900 border-b border-[#E6E2DA] dark:border-slate-800 px-5 py-4 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="rounded bg-[#EEF2F7] dark:bg-slate-800 px-1.5 py-0.5 font-bold text-[#1E3A5F] dark:text-sky-300">
                  {subjectName}
                </span>
                <span>›</span>
                <span className="truncate">{map.rootTitle}</span>
                <span>›</span>
                <span className="truncate text-[#9E7B2F] dark:text-amber-300 font-bold">
                  {branch.title}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {(leaf as { symbol?: string }).symbol && (
                  <span
                    aria-hidden="true"
                    className="h-9 w-9 rounded-xl bg-[#F6F1E3] border border-[#E2D5B5] flex items-center justify-center text-lg shrink-0"
                  >
                    {(leaf as { symbol?: string }).symbol}
                  </span>
                )}
                <h2 className="font-academic text-lg sm:text-xl font-bold text-[#1E3A5F] dark:text-white leading-snug">
                  {leaf.label}
                </h2>
                {leaf.badge && (
                  <span className="rounded-md bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-[#F3DE9A]">
                    {leaf.badge}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isTtsSupported() && (
                <button
                  type="button"
                  onClick={handleSpeak}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer ${
                    isSpeaking
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-[#F3DE9A]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                  title={isSpeaking ? 'Okumayı Durdur' : 'Sesli Dinle'}
                >
                  {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onClose();
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* 1. Core Concept Card */}
          <div className="rounded-xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Temel Bilgi &amp; Kural
            </div>
            <p className="reading-prose text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {leaf.detail || 'Bu kavram, ilgili dalın temel başlıklarından biridir.'}
            </p>

            {branch.tip && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200/80 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/40 px-3 py-2.5 text-xs text-amber-950 dark:text-amber-200">
                <Lightbulb className="h-4 w-4 shrink-0 text-[#9E7B2F] dark:text-amber-400 mt-0.5" />
                <div>
                  <strong className="font-bold">Dal Notu: </strong>
                  {branch.tip}
                </div>
              </div>
            )}

            {map.mnemonic && (
              <div className="flex items-start gap-2 rounded-lg border border-[#1E3A5F]/20 dark:border-sky-800/60 bg-[#EEF2F7]/70 dark:bg-sky-950/30 px-3 py-2 text-xs text-[#1E3A5F] dark:text-sky-200">
                <KeyRound className="h-4 w-4 shrink-0 mt-0.5 text-[#9E7B2F]" />
                <div>
                  <strong className="font-bold">Hafıza Şifresi: </strong>
                  {map.mnemonic}
                </div>
              </div>
            )}

            {map.examTrap && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200/80 dark:border-rose-800/60 bg-rose-50/80 dark:bg-rose-950/40 px-3 py-2.5 text-xs text-rose-950 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                <div>
                  <strong className="font-bold">ÖSYM Sınav Tuzağı: </strong>
                  {map.examTrap}
                </div>
              </div>
            )}
          </div>

          {/* 2. Related Lesson Details */}
          {enriched.lesson && (
            <div className="rounded-xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F] dark:text-sky-300">
                  <BookOpen className="h-4 w-4 text-[#9E7B2F]" />
                  Konu Anlatımından Detaylar
                </div>
                <span className="text-[11px] text-slate-400 truncate max-w-[180px]">
                  {enriched.lesson.baslik}
                </span>
              </div>

              {enriched.matchedKeyPoints.length > 0 ? (
                <div className="space-y-2.5">
                  {enriched.matchedKeyPoints.map((kp, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-1.5"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {kp.baslik}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {kp.icerik}
                      </p>
                      {kp.kodlama && (
                        <div className="pt-1 text-[11px] text-[#7D610C] dark:text-amber-300 font-semibold">
                          Şifre ({kp.kodlama.kod}): {kp.kodlama.acilim}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {enriched.lesson.ozet}
                  </p>
                  {enriched.lesson.gunluk_hayat_ornegi?.senaryo && (
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300">
                      <div className="font-bold text-[#1E3A5F] dark:text-sky-300 mb-1">
                        Okul / Uygulama Örneği: {enriched.lesson.gunluk_hayat_ornegi.baslik}
                      </div>
                      {enriched.lesson.gunluk_hayat_ornegi.senaryo}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. Matching Flashcards (Confused Pairs) */}
          {enriched.matchedCards.length > 0 && (
            <div className="rounded-xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F] dark:text-sky-300">
                <Layers className="h-4 w-4 text-[#9E7B2F]" />
                İlgili Kavram Kartları &amp; Karıştırılanlar
              </div>
              <div className="space-y-2.5">
                {enriched.matchedCards.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-1.5 text-xs"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{card.kavram}</div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {card.tanim}
                    </p>
                    {card.karistirilan_kavram && (
                      <div className="rounded-md bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1.5 text-[11px] text-amber-950 dark:text-amber-200">
                        <strong>Karıştırılan ({card.karistirilan_kavram}):</strong> {card.farki}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Interactive Sample ÖSYM Questions */}
          {enriched.matchedQuestions.length > 0 && (
            <div className="rounded-xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F] dark:text-sky-300">
                  <HelpCircle className="h-4 w-4 text-[#9E7B2F]" />
                  Hemen Pekiştir (Soru Bankasından)
                </div>
                <span className="text-[11px] text-slate-400">
                  {enriched.matchedQuestions.length} ilgili soru
                </span>
              </div>

              <div className="space-y-3">
                {enriched.matchedQuestions.map((q, qIdx) => {
                  const picked = answers[q.id];
                  const isCorrect = picked === q.dogru_cevap;
                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-[#F8F7F4]/60 dark:bg-slate-800/40 p-3 space-y-2.5"
                    >
                      <div className="text-[11px] font-bold text-slate-400">
                        Örnek Soru {qIdx + 1} • {q.modul_adi}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-line">
                        {q.soru_metni}
                      </p>
                      <div className="space-y-1.5">
                        {OPTION_KEYS.filter((k) => Boolean(q.siklar[k])).map((k) => {
                          const isThisPicked = picked === k;
                          const isRightOpt = q.dogru_cevap === k;
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#1E3A5F]/50';
                          if (picked) {
                            if (isRightOpt) {
                              cls =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 font-semibold';
                            } else if (isThisPicked) {
                              cls =
                                'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200';
                            } else {
                              cls =
                                'border-slate-200/60 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-400';
                            }
                          }
                          return (
                            <button
                              key={k}
                              type="button"
                              disabled={Boolean(picked)}
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: k }))}
                              className={`w-full flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${cls} ${
                                picked ? 'cursor-default' : 'cursor-pointer'
                              }`}
                            >
                              <span className="font-bold shrink-0">{k})</span>
                              <span className="flex-1 leading-snug">{q.siklar[k]}</span>
                              {picked && isRightOpt && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              )}
                              {picked && isThisPicked && !isRightOpt && (
                                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {picked && (
                        <div
                          className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                            isCorrect
                              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200'
                              : 'border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200'
                          }`}
                        >
                          <div className="font-bold mb-0.5">
                            {isCorrect ? 'Doğru!' : `Doğru Cevap: ${q.dogru_cevap}`}
                          </div>
                          {q.aciklama}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Optional On-Demand AI Deep-Dive */}
          <div className="rounded-xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F] dark:text-sky-300">
                <Sparkles className="h-4 w-4 text-[#9E7B2F]" />
                AI ile Örnekli Derinleştirme
              </div>
              {!aiData && (
                <button
                  type="button"
                  onClick={handleAskAi}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-bold text-[#F3DE9A] hover:bg-[#162C49] disabled:opacity-60 transition cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Hazırlanıyor...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Detaylı Anlat
                    </>
                  )}
                </button>
              )}
            </div>

            {!aiData && !aiError && !aiLoading && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bu maddeyi gerçek okul/idare örneği ve ÖSYM çeldiricileriyle daha derin incelemek
                istersen tek tıkla yapay zekâya sorabilirsin.
              </p>
            )}

            {aiError && (
              <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-800 dark:text-rose-200">
                {aiError}
              </div>
            )}

            {aiData && (
              <div className="space-y-3 text-xs leading-relaxed">
                {aiData.headline && (
                  <div className="font-bold text-sm text-[#1E3A5F] dark:text-white">
                    {aiData.headline}
                  </div>
                )}
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {aiData.simpleExplanation}
                </p>
                {aiData.dailyAnalogy?.story && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 p-3">
                    <div className="font-bold text-[#1E3A5F] dark:text-sky-300 mb-1">
                      Örnek Olay: {aiData.dailyAnalogy.title}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      {aiData.dailyAnalogy.story}
                    </p>
                  </div>
                )}
                {aiData.keyTakeaways?.length > 0 && (
                  <ul className="space-y-1 pl-4 list-disc text-slate-700 dark:text-slate-300">
                    {aiData.keyTakeaways.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer: Sibling Leaf Navigation */}
        <div className="bg-white dark:bg-slate-900 border-t border-[#E6E2DA] dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            disabled={leafIndex <= 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Önceki
          </button>

          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
            {leafIndex + 1} / {totalLeaves} • {branch.title}
          </span>

          <button
            type="button"
            onClick={handleNext}
            disabled={leafIndex >= totalLeaves - 1}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer disabled:cursor-not-allowed"
          >
            Sonraki
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
