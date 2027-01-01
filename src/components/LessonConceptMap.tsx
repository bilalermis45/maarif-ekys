import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  Maximize2,
  Minimize2,
  Network,
  RotateCcw,
  Sparkles,
  Table2,
} from 'lucide-react';
import type { BranchTone, VisualConceptMap } from '../data/lessonConceptMaps';
import {
  formatExactReview,
  formatRelativeReview,
  useMapReviews,
} from '../lib/mapReviews';
import {
  ConceptLeafDetailDrawer,
  type SelectedConceptLeaf,
} from './ConceptLeafDetailDrawer';

const TONE_STYLES: Record<
  BranchTone,
  {
    border: string;
    topBar: string;
    headerBg: string;
    title: string;
    dot: string;
    badge: string;
    line: string;
    stroke: string;
  }
> = {
  navy: {
    border: 'border-[#1E3A5F]/25',
    topBar: 'bg-[#1E3A5F]',
    headerBg: 'bg-[#EEF2F7]/70',
    title: 'text-[#1E3A5F]',
    dot: 'bg-[#1E3A5F]',
    badge: 'bg-[#1E3A5F] text-white',
    line: 'border-[#1E3A5F]/25',
    stroke: '#1E3A5F',
  },
  gold: {
    border: 'border-[#C9A227]/45',
    topBar: 'bg-[#C9A227]',
    headerBg: 'bg-[#FBF6E6]/85',
    title: 'text-[#7D610C]',
    dot: 'bg-[#C9A227]',
    badge: 'bg-[#C9A227] text-slate-950',
    line: 'border-[#C9A227]/45',
    stroke: '#C9A227',
  },
  emerald: {
    border: 'border-emerald-300',
    topBar: 'bg-emerald-600',
    headerBg: 'bg-emerald-50/70',
    title: 'text-emerald-900',
    dot: 'bg-emerald-600',
    badge: 'bg-emerald-700 text-white',
    line: 'border-emerald-300',
    stroke: '#059669',
  },
  indigo: {
    border: 'border-indigo-300',
    topBar: 'bg-indigo-600',
    headerBg: 'bg-indigo-50/70',
    title: 'text-indigo-900',
    dot: 'bg-indigo-600',
    badge: 'bg-indigo-700 text-white',
    line: 'border-indigo-300',
    stroke: '#4F46E5',
  },
  rose: {
    border: 'border-rose-300',
    topBar: 'bg-rose-600',
    headerBg: 'bg-rose-50/70',
    title: 'text-rose-900',
    dot: 'bg-rose-600',
    badge: 'bg-rose-700 text-white',
    line: 'border-rose-300',
    stroke: '#E11D48',
  },
  teal: {
    border: 'border-teal-300',
    topBar: 'bg-teal-600',
    headerBg: 'bg-teal-50/70',
    title: 'text-teal-900',
    dot: 'bg-teal-600',
    badge: 'bg-teal-700 text-white',
    line: 'border-teal-300',
    stroke: '#0D9488',
  },
};

interface LessonConceptMapProps {
  maps: VisualConceptMap[];
  defaultFullscreen?: boolean;
}

export const LessonConceptMap: React.FC<LessonConceptMapProps> = ({
  maps,
  defaultFullscreen = false,
}) => {
  const [selectedMapId, setSelectedMapId] = useState<string>(maps[0]?.id ?? '');
  const [viewMode, setViewMode] = useState<'visual' | 'table'>('visual');
  const [focusedBranchId, setFocusedBranchId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultFullscreen);
  const [selectedLeaf, setSelectedLeaf] = useState<SelectedConceptLeaf | null>(null);
  const { reviews, markReviewed, resetReview } = useMapReviews();

  useEffect(() => {
    setSelectedMapId(maps[0]?.id ?? '');
    setFocusedBranchId(null);
    setSelectedLeaf(null);
  }, [maps]);

  const activeMap = maps.find((m) => m.id === selectedMapId) ?? maps[0];
  if (!activeMap) return null;

  const activeReview = reviews[activeMap.id];
  const visualImage = (activeMap as { visualImage?: string }).visualImage;

  const branchCount = activeMap.branches.length;
  const gridColsClass =
    branchCount <= 2
      ? 'md:grid-cols-2'
      : branchCount === 3
        ? 'md:grid-cols-3'
        : 'md:grid-cols-2 xl:grid-cols-4';

  const content = (
    <div
      className={`rounded-2xl border border-[#1E3A5F]/20 bg-gradient-to-b from-[#F8FAFC] via-white to-[#F8FAFC] overflow-hidden shadow-sm ${
        isExpanded ? 'h-full flex flex-col' : ''
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A5F] text-[#F3DE9A]">
            <Network className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
              Görsel Kavram Haritası
            </div>
            <div className="text-[11px] text-slate-500">
              Maddeye tıkla detay gör • Dala tıkla odaklan
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeReview ? (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => markReviewed(activeMap.id)}
                title={`${formatExactReview(activeReview.lastReviewedAt)} — Tekrar sayısını artırmak için tıkla`}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  ✓ {activeReview.count}x • {formatRelativeReview(activeReview.lastReviewedAt)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => resetReview(activeMap.id)}
                title="Tekrar kaydını sıfırla"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => markReviewed(activeMap.id)}
              title="Bu kavram haritasını tekrar edildi olarak işaretle"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 transition cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Tekrar Edildi</span>
            </button>
          )}

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
            <button
              onClick={() => setViewMode('visual')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${
                viewMode === 'visual'
                  ? 'bg-[#1E3A5F] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              Harita
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#1E3A5F] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Tablo
            </button>
          </div>

          <button
            onClick={() => setIsExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#1E3A5F] hover:bg-[#EEF2F7] cursor-pointer"
            title={isExpanded ? 'Küçült' : 'Tam Ekran Gör'}
          >
            {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isExpanded ? 'Küçült' : 'Büyüt'}</span>
          </button>
        </div>
      </div>

      {/* Sub-map Tabs (e.g. Danıştay / Sayıştay / Yargıtay / AYM / Genel) */}
      {maps.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
          <span className="text-[11px] font-bold text-slate-500 mr-1">Alt Haritalar:</span>
          {maps.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setSelectedMapId(m.id);
                setFocusedBranchId(null);
              }}
              className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                m.id === activeMap.id
                  ? 'bg-[#1E3A5F] text-[#F3DE9A] shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-[#1E3A5F]/40'
              }`}
            >
              {m.tabLabel}
            </button>
          ))}
        </div>
      )}

      {/* Main Canvas */}
      <div
        className={`p-4 sm:p-6 ${isExpanded ? 'flex-1 overflow-y-auto' : ''}`}
        style={{
          backgroundImage:
            viewMode === 'visual'
              ? 'radial-gradient(circle, rgba(30,58,95,0.08) 1px, transparent 1px)'
              : undefined,
          backgroundSize: '20px 20px',
        }}
      >
        {viewMode === 'visual' ? (
          <div className="space-y-0">
            {/* 1. CENTRAL ROOT HUB NODE */}
            <div className="flex justify-center">
              <div
                className={`relative w-full rounded-2xl border-2 border-[#C9A227]/70 bg-gradient-to-br from-[#1E3A5F] via-[#234570] to-[#173050] px-5 py-4 text-white shadow-lg ${
                  visualImage
                    ? 'max-w-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left'
                    : 'max-w-xl text-center'
                }`}
              >
                {visualImage && (
                  <div className="w-full max-w-[220px] sm:w-44 aspect-[4/3] rounded-xl overflow-hidden border border-[#C9A227]/45 shadow-sm shrink-0 bg-[#162C49]">
                    <img
                      src={visualImage}
                      alt={activeMap.rootTitle}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        const wrapper = e.currentTarget.parentElement;
                        if (wrapper) {
                          wrapper.style.display = 'none';
                        } else {
                          e.currentTarget.style.display = 'none';
                        }
                      }}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F3DE9A]">
                    <Sparkles className="h-3 w-3" /> MERKEZ KAVRAM
                  </div>
                  <h3 className="mt-1.5 font-academic text-lg sm:text-xl font-bold tracking-tight">
                    {activeMap.rootTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-200 leading-relaxed">
                    {activeMap.rootSubtitle}
                  </p>
                  {activeMap.mnemonic && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#C9A227]/20 border border-[#C9A227]/50 px-3 py-1 text-[11px] font-bold text-[#F3DE9A]">
                      <KeyRound className="h-3.5 w-3.5 shrink-0" />
                      <span>{activeMap.mnemonic}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. CURVED SVG CONNECTOR TREE (Desktop) */}
            <div className="hidden md:block w-full h-11 -my-0.5">
              <svg
                viewBox="0 0 1000 44"
                preserveAspectRatio="none"
                className="w-full h-full"
                aria-hidden="true"
              >
                {activeMap.branches.map((branch, idx) => {
                  const cols = branchCount <= 2 ? branchCount : branchCount === 3 ? 3 : Math.min(4, branchCount);
                  const colIdx = idx % cols;
                  const targetX = ((colIdx + 0.5) / cols) * 1000;
                  const stroke = TONE_STYLES[branch.tone].stroke;
                  const dimmed = focusedBranchId && focusedBranchId !== branch.id;
                  return (
                    <g key={branch.id} opacity={dimmed ? 0.25 : 0.85}>
                      <path
                        d={`M 500 0 C 500 22, ${targetX} 18, ${targetX} 44`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={focusedBranchId === branch.id ? '3.5' : '2.2'}
                      />
                      <circle cx={targetX} cy="41" r="4" fill={stroke} />
                    </g>
                  );
                })}
                <circle cx="500" cy="3" r="4.5" fill="#C9A227" />
              </svg>
            </div>

            {/* Mobile Vertical Trunk */}
            <div className="flex justify-center md:hidden py-2">
              <div className="h-5 w-0.5 bg-[#1E3A5F]/35 rounded-full" />
            </div>

            {/* 3. COLOR-CODED CATEGORY BRANCH NODES */}
            <div className={`grid grid-cols-1 gap-3.5 ${gridColsClass}`}>
              {activeMap.branches.map((branch, bIdx) => {
                const st = TONE_STYLES[branch.tone];
                const isFocused = focusedBranchId === branch.id;
                const isDimmed = focusedBranchId !== null && !isFocused;
                return (
                  <div
                    key={branch.id}
                    onClick={() =>
                      setFocusedBranchId((prev) => (prev === branch.id ? null : branch.id))
                    }
                    className={`group rounded-2xl border-2 bg-white overflow-hidden transition-all duration-200 cursor-pointer ${
                      st.border
                    } ${
                      isFocused
                        ? 'ring-2 ring-[#C9A227] shadow-md scale-[1.01]'
                        : isDimmed
                          ? 'opacity-45 hover:opacity-85'
                          : 'shadow-xs hover:shadow-md hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Branch Top Accent Bar */}
                    <div className={`h-1.5 w-full ${st.topBar}`} />

                    {/* Branch Header Node */}
                    <div className={`flex items-center gap-2 px-3.5 py-2.5 border-b border-slate-100 ${st.headerBg}`}>
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${st.badge}`}
                      >
                        {bIdx + 1}
                      </span>
                      <div className={`text-xs sm:text-sm font-bold leading-snug ${st.title}`}>
                        {branch.title}
                      </div>
                    </div>

                    {/* Sub-Nodes / Leaf Tree */}
                    <div className="p-3.5 space-y-2.5">
                      <ul className={`space-y-1.5 border-l-2 pl-3 ${st.line}`}>
                        {branch.leaves.map((leaf, lIdx) => (
                          <li
                            key={lIdx}
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLeaf({
                                map: activeMap,
                                branch,
                                leaf,
                                leafIndex: lIdx,
                              });
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedLeaf({
                                  map: activeMap,
                                  branch,
                                  leaf,
                                  leafIndex: lIdx,
                                });
                              }
                            }}
                            className="group/leaf relative text-xs leading-relaxed rounded-lg -mx-1.5 px-1.5 py-1 hover:bg-slate-50/90 transition cursor-pointer"
                            title="Detaylı bilgi, konu anlatımı ve örnek soru için tıkla"
                          >
                            <span
                              className={`absolute -left-[11px] top-2.5 h-2 w-2 rounded-full ring-2 ring-white ${st.dot}`}
                            />
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                {(leaf as { symbol?: string }).symbol && (
                                  <span
                                    aria-hidden="true"
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#F8F7F4] border border-[#E6E2DA] text-xs shrink-0"
                                  >
                                    {(leaf as { symbol?: string }).symbol}
                                  </span>
                                )}
                                <span className="font-bold text-slate-900 group-hover/leaf:text-[#1E3A5F] transition">
                                  {leaf.label}
                                </span>
                                {leaf.badge && (
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${st.badge}`}
                                  >
                                    {leaf.badge}
                                  </span>
                                )}
                              </div>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover/leaf:text-[#1E3A5F] group-hover/leaf:translate-x-0.5 transition mt-0.5" />
                            </div>
                            {leaf.detail && (
                              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 leading-snug">
                                {leaf.detail}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>

                      {branch.tip && (
                        <div className="rounded-lg bg-amber-50/80 border border-amber-200/70 px-2.5 py-1.5 text-[11px] text-amber-950">
                          <strong>Not:</strong> {branch.tip}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4. EXAM TRAP FOOTER BANNER */}
            {activeMap.examTrap && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/75 px-4 py-3 text-xs text-rose-950">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-700 mt-0.5" />
                <div>
                  <strong className="text-rose-800">ÖSYM Sınav Tuzağı: </strong>
                  {activeMap.examTrap}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* COMPACT SINGLE-TABLE MODE */
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#1E3A5F] text-white">
                  <tr>
                    <th className="px-4 py-2.5 font-bold whitespace-nowrap">Kategori / Dal</th>
                    <th className="px-4 py-2.5 font-bold whitespace-nowrap">Alt Kavram</th>
                    <th className="px-4 py-2.5 font-bold">Özet Bilgi / Kural</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeMap.branches.flatMap((b) =>
                    b.leaves.map((leaf, lIdx) => (
                      <tr
                        key={`${b.id}-${lIdx}`}
                        onClick={() =>
                          setSelectedLeaf({
                            map: activeMap,
                            branch: b,
                            leaf,
                            leafIndex: lIdx,
                          })
                        }
                        className="hover:bg-slate-50/90 cursor-pointer transition"
                        title="Detaylı bilgi için tıkla"
                      >
                        <td className="px-4 py-2.5 font-bold text-[#1E3A5F] align-top whitespace-nowrap">
                          {lIdx === 0 ? b.title : ''}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900 align-top">
                          <div className="inline-flex flex-wrap items-center gap-1.5">
                            {(leaf as { symbol?: string }).symbol && (
                              <span
                                aria-hidden="true"
                                className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#F8F7F4] border border-[#E6E2DA] text-xs shrink-0"
                              >
                                {(leaf as { symbol?: string }).symbol}
                              </span>
                            )}
                            <span>{leaf.label}</span>
                            {leaf.badge && (
                              <span className="rounded bg-[#FBF6E6] border border-[#E8D595] px-1.5 py-0.5 text-[10px] font-bold text-[#7D610C]">
                                {leaf.badge}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-slate-700 align-top leading-relaxed">
                          <div className="flex items-start justify-between gap-2">
                            <span>{leaf.detail || '—'}</span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 mt-0.5" />
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {activeMap.examTrap && (
              <div className="border-t border-slate-200 bg-amber-50/70 px-4 py-2.5 text-xs text-slate-800">
                <strong className="text-[#7D610C]">Sınav Tuzağı: </strong>
                {activeMap.examTrap}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const drawerPortal =
    selectedLeaf && typeof document !== 'undefined'
      ? createPortal(
          <ConceptLeafDetailDrawer
            selection={selectedLeaf}
            onClose={() => setSelectedLeaf(null)}
            onSelectLeaf={(next) => setSelectedLeaf(next)}
          />,
          document.body
        )
      : null;

  if (isExpanded) {
    return (
      <>
        <div className="fixed inset-0 z-50 bg-slate-900/60 p-3 sm:p-6 backdrop-blur-[2px]">
          <div className="mx-auto h-full max-w-6xl">{content}</div>
        </div>
        {drawerPortal}
      </>
    );
  }

  return (
    <>
      {content}
      {drawerPortal}
    </>
  );
};
