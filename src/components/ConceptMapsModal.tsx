import React, { useMemo, useState } from 'react';
import { ArrowDownAZ, Network, Search, X } from 'lucide-react';
import { portalData, SUBJECT_MAP, SUBJECTS } from '../data/dataLoader';
import { CUSTOM_CONCEPT_MAPS, getConceptMapsForLesson, type VisualConceptMap } from '../data/lessonConceptMaps';
import type { SubjectId } from '../types';
import { LessonConceptMap } from './LessonConceptMap';

interface ConceptMapsModalProps {
  open: boolean;
  onClose: () => void;
  initialSubject?: SubjectId | 'all';
}

interface OrderedMapEntry {
  map: VisualConceptMap;
  orderNo: number;
  subjectIndex: number;
  unitIndex: number;
  unitTitle: string;
  lessonTitle: string;
  isCustom: boolean;
}

export const ConceptMapsModal: React.FC<ConceptMapsModalProps> = ({
  open,
  onClose,
  initialSubject = 'all',
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [query, setQuery] = useState('');

  // Strictly ordered by curriculum: Subject order → Unit/Module/Law order → Lesson order → Main map then sub-maps
  const orderedMaps = useMemo<OrderedMapEntry[]>(() => {
    const lessonMeta = new Map<
      string,
      { subjectIndex: number; unitIndex: number; lessonIndex: number; unitTitle: string; lessonTitle: string }
    >();

    portalData.lessons.forEach((lesson, lIdx) => {
      const sIdx = SUBJECTS.findIndex((s) => s.id === lesson.ders_id);
      const subj = SUBJECT_MAP[lesson.ders_id];
      const uIdx = subj ? subj.units.findIndex((u) => u.id === lesson.unit_id) : -1;
      const uTitle = uIdx >= 0 && subj ? subj.units[uIdx].title : lesson.baslik;
      lessonMeta.set(lesson.id, {
        subjectIndex: sIdx >= 0 ? sIdx : 99,
        unitIndex: uIdx >= 0 ? uIdx : 99,
        lessonIndex: lIdx,
        unitTitle: uTitle,
        lessonTitle: lesson.baslik,
      });
    });

    const entries: OrderedMapEntry[] = [];
    const seenIds = new Set<string>();

    // Collect lesson main maps & custom sub-maps
    const pushMap = (map: VisualConceptMap, isCustom: boolean) => {
      if (seenIds.has(map.id)) return;
      seenIds.add(map.id);
      const meta = lessonMeta.get(map.lessonId);
      const fallbackSIdx = SUBJECTS.findIndex((s) => s.id === map.subjectId);
      entries.push({
        map,
        orderNo: 0,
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

    // Sort in strict topic order (subject → unit → lesson → main map first, then detailed sub-maps)
    entries.sort((a, b) => {
      if (a.subjectIndex !== b.subjectIndex) return a.subjectIndex - b.subjectIndex;
      if (a.unitIndex !== b.unitIndex) return a.unitIndex - b.unitIndex;
      if (a.lessonTitle !== b.lessonTitle) return a.lessonTitle.localeCompare(b.lessonTitle, 'tr');
      if (a.isCustom !== b.isCustom) return a.isCustom ? 1 : -1;
      return 0;
    });

    return entries.map((e, idx) => ({ ...e, orderNo: idx + 1 }));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return orderedMaps.filter((entry) => {
      const m = entry.map;
      if (subjectFilter !== 'all' && m.subjectId !== subjectFilter) return false;
      if (!q) return true;
      const flat = m.branches
        .map((b) => `${b.title} ${b.leaves.map((l) => `${l.label} ${l.detail || ''}`).join(' ')}`)
        .join(' ');
      return `${entry.unitTitle} ${entry.lessonTitle} ${m.rootTitle} ${m.rootSubtitle} ${m.tabLabel} ${m.mnemonic || ''} ${flat}`
        .toLocaleLowerCase('tr-TR')
        .includes(q);
    });
  }, [orderedMaps, subjectFilter, query]);

  // Group filtered maps by subject while preserving topic order
  const grouped = useMemo(() => {
    const map = new Map<SubjectId, OrderedMapEntry[]>();
    for (const entry of filtered) {
      const list = map.get(entry.map.subjectId) ?? [];
      list.push(entry);
      map.set(entry.map.subjectId, list);
    }
    return SUBJECTS.filter((s) => map.has(s.id)).map((s) => ({
      subject: s,
      items: map.get(s.id)!,
    }));
  }, [filtered]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-6 backdrop-blur-[2px]">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-[#1E3A5F] to-[#274B7A] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Network className="h-5 w-5 text-[#F3DE9A]" />
            </div>
            <div>
              <h2 className="font-academic text-lg font-bold leading-tight">
                Görsel Kavram Haritaları ({orderedMaps.length} Harita)
              </h2>
              <p className="text-xs text-slate-200 inline-flex items-center gap-1.5">
                <ArrowDownAZ className="h-3.5 w-3.5 text-[#F3DE9A]" />
                Konu ve müfredat sırasına göre düzenlenmiş tam arşiv
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-3 space-y-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ara: Danıştay, Sayıştay, Yargıtay, AYM, 657, Vali, Maarif, Erdem, Hawthorne..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSubjectFilter('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                subjectFilter === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tümü ({orderedMaps.length})
            </button>
            {SUBJECTS.map((s) => {
              const cnt = orderedMaps.filter((e) => e.map.subjectId === s.id).length;
              return (
                <button
                  key={s.id}
                  onClick={() => setSubjectFilter(s.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    subjectFilter === s.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {s.shortName} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        {/* Ordered & Grouped Visual Maps */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-8 bg-slate-50/40">
          {grouped.map(({ subject, items }) => (
            <section key={subject.id} className="space-y-4">
              <div className="sticky top-0 z-10 flex items-center justify-between rounded-xl border border-[#1E3A5F]/15 bg-white/95 px-4 py-2.5 shadow-2xs backdrop-blur-xs">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-extrabold text-[#F3DE9A]">
                    {subject.code}
                  </span>
                  <h3 className="text-sm font-bold text-[#1E3A5F]">{subject.name}</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  {items.length} harita • Konu sırasıyla
                </span>
              </div>

              <div className="space-y-5">
                {items.map((entry, idx) => (
                  <div key={entry.map.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 px-1">
                      <span className="inline-flex h-5 min-w-[24px] items-center justify-center rounded-md bg-[#C9A227] px-1.5 text-[10px] font-extrabold text-slate-950">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#1E3A5F]">
                        {entry.unitTitle}
                      </span>
                      {entry.isCustom && (
                        <span className="rounded-full border border-[#E8D595] bg-[#FBF6E6] px-2 py-0.5 text-[10px] font-bold text-[#7D610C]">
                          Detay Harita • {entry.map.tabLabel}
                        </span>
                      )}
                    </div>
                    <LessonConceptMap maps={[entry.map]} />
                  </div>
                ))}
              </div>
            </section>
          ))}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">
              Aramanıza uygun kavram haritası bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
