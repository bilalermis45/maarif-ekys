import React, { useMemo, useState } from 'react';
import {
  ArrowDownAZ,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Network,
  RotateCcw,
  Search,
} from 'lucide-react';
import { portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import {
  CUSTOM_CONCEPT_MAPS,
  getConceptMapsForLesson,
  type VisualConceptMap,
} from '../data/lessonConceptMaps';
import {
  formatExactReview,
  formatRelativeReview,
  useMapReviews,
} from '../lib/mapReviews';
import type { SubjectId } from '../types';
import { LessonConceptMap } from './LessonConceptMap';
import { PdfLibraryModal } from './PdfLibraryModal';

interface OrderedMapEntry {
  map: VisualConceptMap;
  subjectIndex: number;
  unitIndex: number;
  unitTitle: string;
  lessonTitle: string;
  isCustom: boolean;
}

export const ConceptMapsView: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('tymm');
  const [selectedUnitTitle, setSelectedUnitTitle] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'unreviewed' | 'reviewed'>('all');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [showPdfLibrary, setShowPdfLibrary] = useState<boolean>(false);
  const { reviews, markReviewed, resetReview } = useMapReviews();

  // Strictly ordered: Subject → Unit/Module/Law → Lesson → Main map then detailed sub-maps
  const orderedMaps = useMemo<OrderedMapEntry[]>(() => {
    const lessonMeta = new Map<
      string,
      {
        subjectIndex: number;
        unitIndex: number;
        unitTitle: string;
        lessonTitle: string;
      }
    >();

    portalData.lessons.forEach((lesson) => {
      const sIdx = SUBJECTS.findIndex((s) => s.id === lesson.ders_id);
      const subj = SUBJECT_MAP[lesson.ders_id];
      const uIdx = subj ? subj.units.findIndex((u) => u.id === lesson.unit_id) : -1;
      const uTitle = uIdx >= 0 && subj ? subj.units[uIdx].title : lesson.baslik;
      lessonMeta.set(lesson.id, {
        subjectIndex: sIdx >= 0 ? sIdx : 99,
        unitIndex: uIdx >= 0 ? uIdx : 99,
        unitTitle: uTitle,
        lessonTitle: lesson.baslik,
      });
    });

    const entries: OrderedMapEntry[] = [];
    const seenIds = new Set<string>();

    const pushMap = (map: VisualConceptMap, isCustom: boolean) => {
      if (seenIds.has(map.id)) return;
      seenIds.add(map.id);
      const meta = lessonMeta.get(map.lessonId);
      const fallbackSIdx = SUBJECTS.findIndex((s) => s.id === map.subjectId);
      entries.push({
        map,
        subjectIndex: meta?.subjectIndex ?? (fallbackSIdx >= 0 ? fallbackSIdx : 99),
        unitIndex: meta?.unitIndex ?? 99,
        unitTitle: meta?.unitTitle ?? (SUBJECT_MAP[map.subjectId]?.name ?? ''),
        lessonTitle: meta?.lessonTitle ?? map.rootTitle,
        isCustom,
      });
    };

    for (const lesson of portalData.lessons) {
      const lessonMaps = getConceptMapsForLesson(lesson);
      const autoMap = lessonMaps.find((m) => m.id.startsWith('auto-'));
      if (autoMap) pushMap(autoMap, false);
    }
    for (const custom of CUSTOM_CONCEPT_MAPS) {
      pushMap(custom, true);
    }

    entries.sort((a, b) => {
      if (a.subjectIndex !== b.subjectIndex) return a.subjectIndex - b.subjectIndex;
      if (a.unitIndex !== b.unitIndex) return a.unitIndex - b.unitIndex;
      if (a.lessonTitle !== b.lessonTitle)
        return a.lessonTitle.localeCompare(b.lessonTitle, 'tr');
      if (a.isCustom !== b.isCustom) return a.isCustom ? 1 : -1;
      return 0;
    });

    return entries;
  }, []);

  const subjectMaps = useMemo(
    () => orderedMaps.filter((e) => e.map.subjectId === selectedSubject),
    [orderedMaps, selectedSubject]
  );

  const unitList = useMemo(() => {
    const seen = new Set<string>();
    const list: { title: string; count: number }[] = [];
    for (const e of subjectMaps) {
      if (!seen.has(e.unitTitle)) {
        seen.add(e.unitTitle);
        list.push({
          title: e.unitTitle,
          count: subjectMaps.filter((x) => x.unitTitle === e.unitTitle).length,
        });
      }
    }
    return list;
  }, [subjectMaps]);

  const reviewedCount = useMemo(
    () => subjectMaps.filter((e) => Boolean(reviews[e.map.id])).length,
    [subjectMaps, reviews]
  );

  const visibleMaps = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return subjectMaps.filter((entry) => {
      if (selectedUnitTitle !== 'all' && entry.unitTitle !== selectedUnitTitle) return false;
      const isReviewed = Boolean(reviews[entry.map.id]);
      if (reviewFilter === 'reviewed' && !isReviewed) return false;
      if (reviewFilter === 'unreviewed' && isReviewed) return false;
      if (!q) return true;
      const flat = entry.map.branches
        .map(
          (b) => `${b.title} ${b.leaves.map((l) => `${l.label} ${l.detail || ''}`).join(' ')}`
        )
        .join(' ');
      return `${entry.unitTitle} ${entry.lessonTitle} ${entry.map.rootTitle} ${entry.map.rootSubtitle} ${entry.map.tabLabel} ${entry.map.mnemonic || ''} ${flat}`
        .toLocaleLowerCase('tr-TR')
        .includes(q);
    });
  }, [subjectMaps, selectedUnitTitle, query, reviewFilter, reviews]);

  const activeSubjectObj = SUBJECT_MAP[selectedSubject];

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#162C49] via-[#1E3A5F] to-[#244673] p-5 sm:p-6 text-white shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#F3DE9A]">
              <ArrowDownAZ className="h-3.5 w-3.5" />
              Ders Ders &amp; Müfredat Sırasına Göre Düzenlenmiş
            </div>
            <h1 className="font-academic text-2xl font-bold flex items-center gap-2">
              <Network className="h-6 w-6 text-[#F3DE9A]" />
              Görsel Kavram Haritaları ({orderedMaps.length} Harita)
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
              Önce dersi seç, ardından ünite/kanun sırasına göre sade, yüksek kontrastlı kavram
              haritalarıyla hızlı tekrar yap.
            </p>
          </div>
          <button
            onClick={() => setShowPdfLibrary(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-[#D8B238] transition cursor-pointer shrink-0"
          >
            <BookOpen className="h-4 w-4" />
            PDF Kütüphanesi (3 Kitapçık • 55 Harita)
          </button>
        </div>
      </section>

      {/* 1. Subject Cards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          1. Ders Seçimi
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {SUBJECTS.map((s) => {
            const cnt = orderedMaps.filter((e) => e.map.subjectId === s.id).length;
            const active = selectedSubject === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSubject(s.id);
                  setSelectedUnitTitle('all');
                  setQuery('');
                }}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-[#1E3A5F]/40 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? 'bg-[#C9A227] text-slate-950' : 'bg-[#EEF2F7] text-[#1E3A5F]'
                    }`}
                  >
                    {s.code}
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums ${
                      active ? 'text-[#F3DE9A]' : 'text-slate-400'
                    }`}
                  >
                    {cnt} harita
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold leading-snug line-clamp-1">
                  {s.shortName}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Search + Ordered Unit Pills */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2. {activeSubjectObj.name} — Sıralı Konu Filtresi
          </span>
          <div className="relative sm:w-72">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kavram ara (Danıştay, 657, KEP...)"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-2.5">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-bold self-start">
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'unreviewed', label: 'Tekrar Edilmedi' },
                { id: 'reviewed', label: 'Tekrar Edildi' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReviewFilter(opt.id)}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  reviewFilter === opt.id
                    ? 'bg-[#1E3A5F] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {reviewedCount} / {subjectMaps.length} tekrar edildi
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedUnitTitle('all')}
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
              selectedUnitTitle === 'all'
                ? 'bg-[#1E3A5F] text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
            }`}
          >
            Tümü ({subjectMaps.length})
          </button>
          {unitList.map((u, idx) => {
            const active = selectedUnitTitle === u.title;
            return (
              <button
                key={u.title}
                onClick={() => setSelectedUnitTitle(active ? 'all' : u.title)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#C9A227] text-slate-950 font-bold'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                {idx + 1}. {u.title} ({u.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Ordered Concept Maps List (Collapsible for cleanliness) */}
      <div className="space-y-4">
        {visibleMaps.map((entry, idx) => {
          const isCollapsed = Boolean(collapsedIds[entry.map.id]);
          const rec = reviews[entry.map.id];
          const toggleCollapse = () =>
            setCollapsedIds((prev) => ({
              ...prev,
              [entry.map.id]: !prev[entry.map.id],
            }));
          return (
            <div
              key={entry.map.id}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={toggleCollapse}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCollapse();
                  }
                }}
                className="w-full flex items-center justify-between gap-3 bg-slate-50/70 px-4 py-3 text-left hover:bg-slate-100/70 transition cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-lg bg-[#1E3A5F] px-1.5 text-[11px] font-extrabold text-[#F3DE9A]">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-[#1E3A5F] truncate">
                    {entry.map.rootTitle}
                  </span>
                  <span className="hidden sm:inline text-xs text-slate-500 truncate">
                    • {entry.unitTitle}
                  </span>
                  {entry.isCustom && (
                    <span className="rounded-full border border-[#E8D595] bg-[#FBF6E6] px-2 py-0.5 text-[10px] font-bold text-[#7D610C]">
                      Detay Harita
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {rec ? (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markReviewed(entry.map.id);
                        }}
                        title={`${formatExactReview(rec.lastReviewedAt)} — Tekrar sayısını artırmak için tıkla`}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                      >
                        <span>
                          ✓ {rec.count}x • {formatRelativeReview(rec.lastReviewedAt)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          resetReview(entry.map.id);
                        }}
                        title="Tekrar kaydını sıfırla"
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markReviewed(entry.map.id);
                      }}
                      title="Bu kavram haritasını tekrar edildi olarak işaretle"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 transition cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Tekrar Et</span>
                    </button>
                  )}

                  {isCollapsed ? (
                    <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                </div>
              </div>

              {!isCollapsed && (
                <div className="p-3 sm:p-4 border-t border-slate-100">
                  <LessonConceptMap maps={[entry.map]} />
                </div>
              )}
            </div>
          );
        })}

        {visibleMaps.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Aramanıza uygun kavram haritası bulunamadı.
          </div>
        )}
      </div>

      <PdfLibraryModal open={showPdfLibrary} onClose={() => setShowPdfLibrary(false)} />
    </div>
  );
};
