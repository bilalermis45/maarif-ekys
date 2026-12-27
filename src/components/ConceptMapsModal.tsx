import React, { useMemo, useState } from 'react';
import { Network, Search, X } from 'lucide-react';
import { portalData, SUBJECTS } from '../data/dataLoader';
import { CUSTOM_CONCEPT_MAPS, getConceptMapsForLesson } from '../data/lessonConceptMaps';
import type { SubjectId } from '../types';
import { LessonConceptMap } from './LessonConceptMap';

interface ConceptMapsModalProps {
  open: boolean;
  onClose: () => void;
  initialSubject?: SubjectId | 'all';
}

export const ConceptMapsModal: React.FC<ConceptMapsModalProps> = ({
  open,
  onClose,
  initialSubject = 'all',
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [query, setQuery] = useState('');

  const allMaps = useMemo(() => {
    const mapList = [...CUSTOM_CONCEPT_MAPS];
    for (const lesson of portalData.lessons) {
      const lessonMaps = getConceptMapsForLesson(lesson);
      const autoMap = lessonMaps.find((m) => m.id.startsWith('auto-'));
      if (autoMap) mapList.push(autoMap);
    }
    return mapList;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return allMaps.filter((m) => {
      if (subjectFilter !== 'all' && m.subjectId !== subjectFilter) return false;
      if (!q) return true;
      const flat = m.branches
        .map((b) => `${b.title} ${b.leaves.map((l) => `${l.label} ${l.detail || ''}`).join(' ')}`)
        .join(' ');
      return `${m.rootTitle} ${m.rootSubtitle} ${m.tabLabel} ${m.mnemonic || ''} ${flat}`
        .toLocaleLowerCase('tr-TR')
        .includes(q);
    });
  }, [allMaps, subjectFilter, query]);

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
                Görsel Kavram Haritaları Kütüphanesi ({allMaps.length} Harita)
              </h2>
              <p className="text-xs text-slate-200">
                Danıştay, Sayıştay, Yargıtay, AYM, 657, TYMM ve tüm 32 konunun görsel kavram haritası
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
              Tümü ({allMaps.length})
            </button>
            {SUBJECTS.map((s) => {
              const cnt = allMaps.filter((m) => m.subjectId === s.id).length;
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

        {/* Visual Maps List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6 bg-slate-50/40">
          {filtered.map((m) => (
            <LessonConceptMap key={m.id} maps={[m]} />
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
