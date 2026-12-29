import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import type {
  EnrichedQuestion,
  ErrorPoolEntry,
  QuizMode,
  StudyState,
  SubjectId,
} from '../types';
import { RichStem } from './RichStem';

interface ErrorNotebookViewProps {
  state: StudyState;
  questionById: Record<string, EnrichedQuestion>;
  onStartReinforcementQuiz: (
    questions: EnrichedQuestion[],
    mode: QuizMode,
    filterLabel: string
  ) => void;
  onRemoveFromPool: (questionId: string) => void;
  onToggleFavorite?: (questionId: string) => void;
}

export const ErrorNotebookView: React.FC<ErrorNotebookViewProps> = ({
  state,
  questionById,
  onStartReinforcementQuiz,
  onRemoveFromPool,
  onToggleFavorite,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [reasonFilter, setReasonFilter] = useState<
    'all' | 'wrong' | 'unsure' | 'favorites'
  >('all');
  const [batchSize, setBatchSize] = useState<10 | 20 | 'all'>('all');
  const [quizMode, setQuizMode] = useState<QuizMode>('study');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const poolItems = useMemo(() => {
    return Object.values(state.errorPool)
      .map((entry) => {
        const question = questionById[entry.questionId];
        if (!question) return null;
        return { entry, question };
      })
      .filter(
        (
          item
        ): item is { entry: ErrorPoolEntry; question: EnrichedQuestion } =>
          item !== null
      )
      .sort((a, b) => b.entry.addedAt.localeCompare(a.entry.addedAt));
  }, [state.errorPool, questionById]);

  const favoriteItems = useMemo(() => {
    const list: {
      entry: ErrorPoolEntry | null;
      question: EnrichedQuestion;
      favoritedAt: string;
    }[] = [];
    for (const [questionId, favoritedAt] of Object.entries(
      state.favoriteQuestions ?? {}
    )) {
      const question = questionById[questionId];
      if (!question) continue;
      list.push({
        entry: state.errorPool[questionId] ?? null,
        question,
        favoritedAt,
      });
    }
    return list.sort((a, b) => b.favoritedAt.localeCompare(a.favoritedAt));
  }, [state.favoriteQuestions, state.errorPool, questionById]);

  const favoriteCount = favoriteItems.length;

  const activeSourceItems = useMemo<
    { entry: ErrorPoolEntry | null; question: EnrichedQuestion }[]
  >(() => {
    if (reasonFilter === 'favorites') {
      return favoriteItems;
    }
    return poolItems.filter((item) => {
      if (reasonFilter === 'wrong' && !item.entry.reasons.includes('wrong')) return false;
      if (reasonFilter === 'unsure' && !item.entry.reasons.includes('unsure')) return false;
      return true;
    });
  }, [poolItems, favoriteItems, reasonFilter]);

  const filteredItems = useMemo(() => {
    return activeSourceItems.filter((item) => {
      if (selectedSubject !== 'all' && item.question.ders_id !== selectedSubject) return false;
      return true;
    });
  }, [activeSourceItems, selectedSubject]);

  const handleLaunch = () => {
    if (filteredItems.length === 0) return;
    const subjectLabel =
      selectedSubject === 'all'
        ? 'Tüm EKYS Dersleri'
        : SUBJECT_MAP[selectedSubject]?.name ?? selectedSubject;
    const baseLabel =
      reasonFilter === 'favorites' ? `Favorilerim • ${subjectLabel}` : subjectLabel;
    const picked =
      batchSize === 'all' ? filteredItems : filteredItems.slice(0, batchSize);
    onStartReinforcementQuiz(
      picked.map((i) => i.question),
      quizMode,
      batchSize === 'all' ? baseLabel : `${baseLabel} (Son ${picked.length})`
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E2DA] bg-white p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F1E3] border border-[#E2D5B5] px-3 py-1 text-[11px] font-semibold text-[#7A5C1B] tabular-nums">
              <Sparkles className="h-3.5 w-3.5" />
              2/2 Üst Üste Doğru Temizleme Kuralı (Tüm Dersler)
            </div>
            <h1 className="font-academic text-2xl font-bold text-[#1E3A5F]">
              Akıllı Hata Defteri ve Pekiştirme Havuzu
            </h1>
            <p className="max-w-2xl text-sm text-[#525866]">
              Tüm EKYS derslerinde (hazır testler, AI testleri ve denemeler) yanlış
              yaptığınız veya <strong>&ldquo;Emin Değilim&rdquo;</strong> işaretlediğiniz
              sorular burada toplanır. Üst üste <strong>2 kez doğru</strong> yapınca
              havuzdan otomatik temizlenir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl bg-[#F2EFE9] p-1 text-xs font-semibold">
              <button
                onClick={() => setQuizMode('study')}
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                  quizMode === 'study'
                    ? 'bg-white text-[#1E3A5F]'
                    : 'text-[#525866] hover:text-[#1E2430]'
                }`}
              >
                Çalışma Modu
              </button>
              <button
                onClick={() => setQuizMode('exam')}
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                  quizMode === 'exam'
                    ? 'bg-white text-[#1E3A5F]'
                    : 'text-[#525866] hover:text-[#1E2430]'
                }`}
              >
                Sınav Modu
              </button>
            </div>

            <div className="inline-flex rounded-xl bg-[#F2EFE9] p-1 text-xs font-semibold tabular-nums">
              {([10, 20, 'all'] as const).map((n) => (
                <button
                  key={String(n)}
                  onClick={() => setBatchSize(n)}
                  className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    batchSize === n
                      ? 'bg-white text-[#1E3A5F]'
                      : 'text-[#525866] hover:text-[#1E2430]'
                  }`}
                >
                  {n === 'all' ? 'Tümü' : `${n}`}
                </button>
              ))}
            </div>

            <button
              onClick={handleLaunch}
              disabled={filteredItems.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162C49] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer tabular-nums"
            >
              <Play className="h-4 w-4 fill-current" />
              Pekiştirme Başlat (
              {batchSize === 'all'
                ? filteredItems.length
                : Math.min(batchSize, filteredItems.length)}
              )
            </button>
          </div>
        </div>

        {/* Reason & 5-Subject Filter Strip (horizontal scroll on mobile) */}
        <div className="mt-5 flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pt-4 border-t border-[#E6E2DA]">
          {([
            ['all', 'Tümü'],
            ['wrong', 'Yanlışlar'],
            ['unsure', 'Emin Değilim'],
            ['favorites', `★ Favorilerim (${favoriteCount})`],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              onClick={() => setReasonFilter(val)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer tabular-nums ${
                reasonFilter === val
                  ? 'border-[#E2D5B5] bg-[#F6F1E3] text-[#7A5C1B]'
                  : 'border-[#E6E2DA] bg-white text-[#525866] hover:bg-[#F8F7F4]'
              }`}
            >
              {lbl}
            </button>
          ))}
          <span className="h-6 w-px bg-[#E6E2DA] self-center shrink-0" />
          <button
            onClick={() => setSelectedSubject('all')}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer tabular-nums ${
              selectedSubject === 'all'
                ? 'bg-[#1E3A5F] text-white'
                : 'bg-[#F2EFE9] text-[#525866] hover:bg-[#E6E2DA]'
            }`}
          >
            Tüm Dersler ({activeSourceItems.length})
          </button>
          {SUBJECTS.map((s) => {
            const count = activeSourceItems.filter((i) => i.question.ders_id === s.id).length;
            const isSelected = selectedSubject === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedSubject(s.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer tabular-nums ${
                  isSelected
                    ? 'bg-[#1E3A5F] text-white'
                    : `bg-[#F2EFE9] text-[#525866] hover:bg-[#E6E2DA] ${
                        count === 0 ? 'opacity-50' : ''
                      }`
                }`}
              >
                {s.shortName} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E6E2DA] bg-[#FCFBF8] py-14 px-6 text-center space-y-2.5">
          {reasonFilter === 'favorites' ? (
            <Star className="mx-auto h-10 w-10 text-[#9E7B2F]" />
          ) : (
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          )}
          <h2 className="text-base font-bold text-[#1E2430]">
            {reasonFilter === 'favorites'
              ? favoriteCount === 0
                ? 'Henüz favori sorunuz bulunmuyor.'
                : 'Seçili derste favori soru bulunmuyor.'
              : poolItems.length === 0
                ? 'Pekiştirme havuzunuz şu an tertemiz!'
                : 'Seçili derste havuzda soru bulunmuyor.'}
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#525866]">
            {reasonFilter === 'favorites'
              ? favoriteCount === 0
                ? 'Test çözerken yıldızladığınız sorular (Altın Sorularım) burada toplanır ve tek tıkla pekiştirme testi başlatabilirsiniz.'
                : 'Diğer dersleri kontrol edebilir veya "Tüm Dersler" filtresine geçebilirsiniz.'
              : poolItems.length === 0
                ? 'Herhangi bir EKYS dersinde yanlış yaptığınız veya "Emin Değilim" işaretlediğiniz sorular otomatik olarak buraya eklenecektir.'
                : 'Diğer dersleri kontrol edebilir veya "Tüm Dersler" filtresine geçebilirsiniz.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map(({ entry, question }) => {
            const isOpen = expandedId === question.id;
            const subj = SUBJECT_MAP[question.ders_id];
            const isFavorite = Boolean(state.favoriteQuestions?.[question.id]);

            return (
              <div
                key={question.id}
                className="rounded-2xl border border-[#E6E2DA] bg-white overflow-hidden transition hover:border-[#CFCAC0]"
              >
                <div className="p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-semibold text-white">
                        {subj?.code ?? question.ders_id} • {question.modul_adi}
                      </span>
                      <span className="rounded-md bg-[#F2EFE9] px-2 py-0.5 text-[11px] font-semibold text-[#525866] tabular-nums">
                        Seviye {question.zorluk}
                      </span>
                      {entry?.reasons.includes('wrong') && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          <AlertCircle className="h-3 w-3" />
                          Yanlış Yapıldı
                        </span>
                      )}
                      {entry?.reasons.includes('unsure') && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#F6F1E3] border border-[#E2D5B5] px-2 py-0.5 text-[11px] font-semibold text-[#7A5C1B]">
                          <Bookmark className="h-3 w-3" />
                          Emin Değilim
                        </span>
                      )}
                      {isFavorite && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#F6F1E3] border border-[#E2D5B5] px-2 py-0.5 text-[11px] font-semibold text-[#7A5C1B]">
                          <Star className="h-3 w-3 fill-[#9E7B2F] text-[#9E7B2F]" />
                          Favori
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-medium text-[#686C74]">
                      Kazanım: {question.kazanim}
                    </p>

                    <div
                      className={`text-sm font-medium text-[#1E2430] ${
                        isOpen ? '' : 'line-clamp-3'
                      }`}
                    >
                      <RichStem text={question.soru_metni} />
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                    {entry && (
                      <div
                        className="inline-flex items-center gap-1 text-sm leading-none tracking-widest"
                        title={`Pekiştirme serisi: ${entry.streak}/2`}
                        aria-label={`Pekiştirme serisi: ${entry.streak}/2`}
                      >
                        <span className={entry.streak >= 1 ? 'text-emerald-600' : 'text-[#CFCAC0]'}>
                          {entry.streak >= 1 ? '●' : '○'}
                        </span>
                        <span className={entry.streak >= 2 ? 'text-emerald-600' : 'text-[#CFCAC0]'}>
                          {entry.streak >= 2 ? '●' : '○'}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      {(isFavorite || reasonFilter === 'favorites') && (
                        <button
                          type="button"
                          onClick={() => onToggleFavorite?.(question.id)}
                          title="Favorilerden çıkar"
                          aria-label="Favorilerden çıkar"
                          className="rounded-lg border border-[#E2D5B5] bg-[#F6F1E3] p-1.5 text-[#7A5C1B] transition hover:bg-[#EFE6CE] cursor-pointer"
                        >
                          <Star className="h-3.5 w-3.5 fill-[#9E7B2F] text-[#9E7B2F]" />
                        </button>
                      )}
                      <button
                        onClick={() => setExpandedId(isOpen ? null : question.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2DA] px-2.5 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#F8F7F4] cursor-pointer"
                      >
                        {isOpen ? 'Çözümü Gizle' : 'Çözümü İncele'}
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {isOpen && entry && (
                        <button
                          onClick={() => onRemoveFromPool(question.id)}
                          title="Havuzdan manuel çıkar"
                          className="rounded-lg border border-[#E6E2DA] p-1.5 text-[#686C74] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-[#E6E2DA] bg-[#F8F7F3] px-5 py-4 space-y-3">
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {(['A', 'B', 'C', 'D', 'E'] as const).map((k) => {
                        const isCorrect = k === question.dogru_cevap;
                        return (
                          <div
                            key={k}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              isCorrect
                                ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                                : 'border-[#E6E2DA] bg-white text-[#1E2430]'
                            }`}
                          >
                            <span className="font-bold mr-1.5">{k})</span>
                            {question.siklar[k]}
                          </div>
                        );
                      })}
                    </div>
                    <div className="rounded-xl border border-[#E6E2DA] border-l-4 border-l-[#1E3A5F] bg-white p-3.5 text-xs leading-relaxed text-[#1E2430]">
                      <span className="font-bold text-[#1E3A5F]">Kaynak Çözümü: </span>
                      {question.aciklama}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {question.ilgili_kavramlar.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#E6E2DA] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A5F]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
