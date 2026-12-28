import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import type { EnrichedQuestion, QuizMode, StudyState, SubjectId } from '../types';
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
}

export const ErrorNotebookView: React.FC<ErrorNotebookViewProps> = ({
  state,
  questionById,
  onStartReinforcementQuiz,
  onRemoveFromPool,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [reasonFilter, setReasonFilter] = useState<'all' | 'wrong' | 'unsure'>('all');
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
        ): item is { entry: (typeof state.errorPool)[string]; question: EnrichedQuestion } =>
          item !== null
      )
      .sort((a, b) => b.entry.addedAt.localeCompare(a.entry.addedAt));
  }, [state.errorPool, questionById]);

  const filteredItems = useMemo(() => {
    return poolItems.filter((item) => {
      if (selectedSubject !== 'all' && item.question.ders_id !== selectedSubject) return false;
      if (reasonFilter === 'wrong' && !item.entry.reasons.includes('wrong')) return false;
      if (reasonFilter === 'unsure' && !item.entry.reasons.includes('unsure')) return false;
      return true;
    });
  }, [poolItems, selectedSubject, reasonFilter]);

  const handleLaunch = () => {
    if (filteredItems.length === 0) return;
    const baseLabel =
      selectedSubject === 'all'
        ? 'Tüm EKYS Dersleri'
        : SUBJECT_MAP[selectedSubject]?.name ?? selectedSubject;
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
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6E6] border border-[#E8D595] px-3 py-1 text-xs font-semibold text-[#8E6F10]">
              <Sparkles className="h-3.5 w-3.5" />
              2/2 Üst Üste Doğru Temizleme Kuralı (Tüm Dersler)
            </div>
            <h1 className="font-academic text-2xl font-bold text-[#1E3A5F]">
              Akıllı Hata Defteri ve Pekiştirme Havuzu
            </h1>
            <p className="max-w-2xl text-sm text-slate-600">
              Tüm EKYS derslerinde (hazır testler, AI testleri ve denemeler) yanlış
              yaptığınız veya <strong>&ldquo;Emin Değilim&rdquo;</strong> işaretlediğiniz
              sorular burada toplanır. Üst üste <strong>2 kez doğru</strong> yapınca
              havuzdan otomatik temizlenir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
              <button
                onClick={() => setQuizMode('study')}
                className={`rounded-md px-3 py-1.5 transition cursor-pointer ${
                  quizMode === 'study'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Çalışma Modu
              </button>
              <button
                onClick={() => setQuizMode('exam')}
                className={`rounded-md px-3 py-1.5 transition cursor-pointer ${
                  quizMode === 'exam'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sınav Modu
              </button>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
              {([10, 20, 'all'] as const).map((n) => (
                <button
                  key={String(n)}
                  onClick={() => setBatchSize(n)}
                  className={`rounded-md px-2.5 py-1.5 transition cursor-pointer ${
                    batchSize === n
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {n === 'all' ? 'Tümü' : `${n}`}
                </button>
              ))}
            </div>

            <button
              onClick={handleLaunch}
              disabled={filteredItems.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C9A227] px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-[#D8B238] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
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
        <div className="mt-5 flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pt-4 border-t border-slate-100">
          {([
            ['all', 'Tümü'],
            ['wrong', 'Yanlışlar'],
            ['unsure', 'Emin Değilim'],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              onClick={() => setReasonFilter(val)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                reasonFilter === val
                  ? 'border-[#C9A227] bg-[#FBF6E6] text-[#7D610C]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lbl}
            </button>
          ))}
          <span className="h-6 w-px bg-slate-200 self-center shrink-0" />
          <button
            onClick={() => setSelectedSubject('all')}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-[#1E3A5F] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tüm Dersler ({poolItems.length})
          </button>
          {SUBJECTS.map((s) => {
            const count = poolItems.filter((i) => i.question.ders_id === s.id).length;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedSubject(s.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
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
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-14 px-6 text-center space-y-2.5">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">
            {poolItems.length === 0
              ? 'Pekiştirme havuzunuz şu an tertemiz!'
              : 'Seçili derste havuzda soru bulunmuyor.'}
          </h2>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            {poolItems.length === 0
              ? 'Herhangi bir EKYS dersinde yanlış yaptığınız veya "Emin Değilim" işaretlediğiniz sorular otomatik olarak buraya eklenecektir.'
              : 'Diğer dersleri kontrol edebilir veya "Tüm Dersler" filtresine geçebilirsiniz.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map(({ entry, question }) => {
            const isOpen = expandedId === question.id;
            const subj = SUBJECT_MAP[question.ders_id];

            return (
              <div
                key={question.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden transition hover:border-slate-300"
              >
                <div className="p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white">
                        {subj?.code ?? question.ders_id} • {question.modul_adi}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        Seviye {question.zorluk}
                      </span>
                      {entry.reasons.includes('wrong') && (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          <AlertCircle className="h-3 w-3" />
                          Yanlış Yapıldı
                        </span>
                      )}
                      {entry.reasons.includes('unsure') && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          <Bookmark className="h-3 w-3" />
                          Emin Değilim
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-medium text-slate-500">
                      Kazanım: {question.kazanim}
                    </p>

                    <div className="text-sm font-medium text-slate-900">
                      <RichStem text={question.soru_metni} />
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                      <span className="text-[11px] font-semibold text-slate-600">
                        Seri:
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            entry.streak >= 1 ? 'bg-emerald-600' : 'bg-slate-300'
                          }`}
                        />
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            entry.streak >= 2 ? 'bg-emerald-600' : 'bg-slate-300'
                          }`}
                        />
                      </div>
                      <span className="text-xs font-bold text-[#1E3A5F]">
                        {entry.streak}/2
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setExpandedId(isOpen ? null : question.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#EEF2F7] cursor-pointer"
                      >
                        {isOpen ? 'Çözümü Gizle' : 'Çözümü İncele'}
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => onRemoveFromPool(question.id)}
                        title="Havuzdan manuel çıkar"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 space-y-3">
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {(['A', 'B', 'C', 'D', 'E'] as const).map((k) => {
                        const isCorrect = k === question.dogru_cevap;
                        return (
                          <div
                            key={k}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              isCorrect
                                ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            <span className="font-bold mr-1.5">{k})</span>
                            {question.siklar[k]}
                          </div>
                        );
                      })}
                    </div>
                    <div className="rounded-lg border border-[#1E3A5F]/15 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                      <span className="font-bold text-[#1E3A5F]">Kaynak Çözümü: </span>
                      {question.aciklama}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {question.ilgili_kavramlar.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#EEF2F7] px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A5F]"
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
