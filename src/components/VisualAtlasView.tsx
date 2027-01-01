import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  GitBranch,
  History,
  KeyRound,
  Layers,
  Map as MapIcon,
  MapPin,
  Sparkles,
  Wind,
  XCircle,
} from 'lucide-react';
import { HistoryVisualStudio } from './HistoryVisualStudio';
import {
  HISTORY_CAUSE_EFFECT_BRIDGES,
  HISTORY_ERAS,
  HISTORY_TRAP_PAIRS,
  TURKEY_ATLAS_LAYERS,
  TURKEY_ATLAS_PINS,
  WIND_ARROWS,
  type AtlasLayerId,
  type EraTone,
  type HistoryTimelineEvent,
  type TurkeyAtlasPin,
} from '../data/visualAtlasData';

const ERA_TONE_STYLES: Record<
  EraTone,
  { badge: string; border: string; dot: string; softBg: string }
> = {
  gold: {
    badge: 'bg-[#F6F1E3] text-[#7A5C1B] border-[#E2D5B5]',
    border: 'border-l-[#9E7B2F]',
    dot: 'bg-[#9E7B2F]',
    softBg: 'bg-[#F6F1E3]/60',
  },
  emerald: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    border: 'border-l-emerald-600',
    dot: 'bg-emerald-600',
    softBg: 'bg-emerald-50/55',
  },
  navy: {
    badge: 'bg-[#EDF1F6] text-[#1E3A5F] border-[#CBD5E1]',
    border: 'border-l-[#1E3A5F]',
    dot: 'bg-[#1E3A5F]',
    softBg: 'bg-[#EDF1F6]/65',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    border: 'border-l-indigo-600',
    dot: 'bg-indigo-600',
    softBg: 'bg-indigo-50/50',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    border: 'border-l-rose-600',
    dot: 'bg-rose-600',
    softBg: 'bg-rose-50/55',
  },
  teal: {
    badge: 'bg-teal-50 text-teal-800 border-teal-200',
    border: 'border-l-teal-600',
    dot: 'bg-teal-600',
    softBg: 'bg-teal-50/50',
  },
};

export const VisualAtlasView: React.FC = () => {
  // Primary default tab: Tarih Görsel Stüdyosu (Haritalar, Posterler & Resimli Kartlar)
  const [atlasTab, setAtlasTab] = useState<'studio' | 'history' | 'geography'>('studio');

  // --- History Tab State ---
  const [selectedEraId, setSelectedEraId] = useState<string>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    HISTORY_ERAS[0].events[0].id
  );

  // --- Geography Tab State ---
  const [activeLayer, setActiveLayer] = useState<AtlasLayerId>('daglar');
  const [blindMapMode, setBlindMapMode] = useState<boolean>(false);
  const [selectedPinId, setSelectedPinId] = useState<string>(
    TURKEY_ATLAS_PINS[0].id
  );
  const [selectedWindId, setSelectedWindId] = useState<string | null>(null);

  const visibleEras = useMemo(() => {
    if (selectedEraId === 'all') return HISTORY_ERAS;
    return HISTORY_ERAS.filter((e) => e.id === selectedEraId);
  }, [selectedEraId]);

  const activeEra = useMemo(
    () => HISTORY_ERAS.find((e) => e.id === selectedEraId) ?? null,
    [selectedEraId]
  );

  const totalHistoryEvents = useMemo(
    () => HISTORY_ERAS.reduce((acc, era) => acc + era.events.length, 0),
    []
  );

  const activeLayerMeta = useMemo(
    () =>
      TURKEY_ATLAS_LAYERS.find((l) => l.id === activeLayer) ??
      TURKEY_ATLAS_LAYERS[0],
    [activeLayer]
  );

  const layerPins = useMemo(
    () => TURKEY_ATLAS_PINS.filter((p) => p.layer === activeLayer),
    [activeLayer]
  );

  const selectedPin: TurkeyAtlasPin = useMemo(() => {
    return layerPins.find((p) => p.id === selectedPinId) ?? layerPins[0];
  }, [layerPins, selectedPinId]);

  const selectedPinIndex = layerPins.findIndex((p) => p.id === selectedPin?.id);

  const selectedWind = useMemo(
    () => WIND_ARROWS.find((w) => w.id === selectedWindId) ?? null,
    [selectedWindId]
  );

  const handleSelectEra = (eraId: string) => {
    setSelectedEraId(eraId);
    if (eraId !== 'all') {
      const target = HISTORY_ERAS.find((e) => e.id === eraId);
      if (target && target.events[0]) {
        setSelectedEventId(target.events[0].id);
      }
    }
  };

  const handleSelectLayer = (layerId: AtlasLayerId) => {
    setActiveLayer(layerId);
    setSelectedWindId(null);
    const firstPin = TURKEY_ATLAS_PINS.find((p) => p.layer === layerId);
    if (firstPin) setSelectedPinId(firstPin.id);
  };

  const handleStepPin = (delta: -1 | 1) => {
    if (layerPins.length === 0) return;
    const nextIdx = (selectedPinIndex + delta + layerPins.length) % layerPins.length;
    setSelectedPinId(layerPins[nextIdx].id);
    setSelectedWindId(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Segmented Switcher Bar */}
      <div className="rounded-2xl border border-[#E6E2DA] bg-white p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E7B2F]">
              <Compass className="h-3.5 w-3.5" />
              Görsel Hafıza &amp; Harita Atlası
            </div>
            <h2 className="font-academic text-lg sm:text-xl font-bold text-[#1E3A5F]">
              {atlasTab === 'studio'
                ? 'Tarih Haritaları, İnfografik Posterler & Resimli Hikâyeler'
                : atlasTab === 'history'
                ? 'Tarih Görsel Zaman Şeridi & Neden-Sonuç Akışı'
                : 'Etkileşimli Türkiye Coğrafya SVG Atlası'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Görsel Atlas Bölümleri"
            className="inline-flex w-full sm:w-auto rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-1 text-xs font-semibold overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={atlasTab === 'studio'}
              onClick={() => setAtlasTab('studio')}
              className={`flex-1 sm:flex-initial shrink-0 whitespace-nowrap inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                atlasTab === 'studio'
                  ? 'bg-[#1E3A5F] text-white shadow-2xs'
                  : 'text-[#52555A] hover:text-[#1A1D21]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Tarih Haritaları &amp; Posterler</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={atlasTab === 'history'}
              onClick={() => setAtlasTab('history')}
              className={`flex-1 sm:flex-initial shrink-0 whitespace-nowrap inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                atlasTab === 'history'
                  ? 'bg-[#1E3A5F] text-white shadow-2xs'
                  : 'text-[#52555A] hover:text-[#1A1D21]'
              }`}
            >
              <History className="h-3.5 w-3.5 shrink-0" />
              <span>Tarih Zaman Şeridi</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={atlasTab === 'geography'}
              onClick={() => setAtlasTab('geography')}
              className={`flex-1 sm:flex-initial shrink-0 whitespace-nowrap inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                atlasTab === 'geography'
                  ? 'bg-[#1E3A5F] text-white shadow-2xs'
                  : 'text-[#52555A] hover:text-[#1A1D21]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>Türkiye Coğrafya Atlası</span>
            </button>
          </div>
        </div>

        {/* Contextual Filter Row */}
        {atlasTab === 'history' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            <button
              type="button"
              onClick={() => handleSelectEra('all')}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer tabular-nums ${
                selectedEraId === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
              }`}
            >
              Tümü ({totalHistoryEvents})
            </button>
            {HISTORY_ERAS.map((era) => {
              const isActive = selectedEraId === era.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => handleSelectEra(era.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#1E3A5F] text-white'
                      : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                  }`}
                >
                  {era.shortTitle}
                </button>
              );
            })}
          </div>
        )}
        {atlasTab === 'geography' && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {TURKEY_ATLAS_LAYERS.map((layer) => {
                const isActive = activeLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => handleSelectLayer(layer.id)}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-[#1E3A5F] text-white'
                        : 'border border-[#E6E2DA] bg-white text-[#52555A] hover:bg-[#F8F7F4]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: isActive ? '#F3DE9A' : layer.accentHex,
                      }}
                    />
                    {layer.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setBlindMapMode((v) => !v)}
              className={`shrink-0 inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                blindMapMode
                  ? 'border-[#9E7B2F] bg-[#F6F1E3] text-[#7A5C1B]'
                  : 'border-[#E6E2DA] bg-[#F8F7F4] text-[#52555A] hover:bg-[#F2EFE9]'
              }`}
            >
              {blindMapMode ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Etiketleri Göster
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Kör Harita (Etiketleri Gizle)
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* TAB 0 (DEFAULT): TARİH GÖRSEL STÜDYOSU (HARİTALAR & POSTERLER)    */}
      {/* ================================================================= */}
      {atlasTab === 'studio' ? (
        <HistoryVisualStudio />
      ) : atlasTab === 'history' ? (
        <div className="space-y-6">
          {/* Subtle Era Engraving Banner when a specific era is selected */}
          {activeEra && (
            <div className="relative overflow-hidden rounded-2xl border border-[#E6E2DA] bg-[#1E3A5F] text-white">
              <img
                src={activeEra.image}
                alt={activeEra.title}
                className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
                loading="lazy"
              />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 p-5 sm:p-6 bg-gradient-to-r from-[#1E3A5F]/95 via-[#1E3A5F]/80 to-[#1E3A5F]/45">
                <div className="space-y-1 max-w-2xl">
                  <span className="inline-block rounded-full border border-[#F3DE9A]/40 bg-[#F3DE9A]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#F3DE9A] tabular-nums">
                    {activeEra.period}
                  </span>
                  <h3 className="font-academic text-xl sm:text-2xl font-bold text-white">
                    {activeEra.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {activeEra.subtitle}
                  </p>
                </div>
                <span className="shrink-0 self-start sm:self-end rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white tabular-nums">
                  {activeEra.events.length} kronolojik dönüm noktası
                </span>
              </div>
            </div>
          )}

          {/* Chronological Visual Timeline */}
          <div className="space-y-5">
            {visibleEras.map((era) => {
              const tone = ERA_TONE_STYLES[era.tone];
              return (
                <section
                  key={era.id}
                  className="rounded-2xl border border-[#E6E2DA] bg-white overflow-hidden"
                >
                  {/* Era Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2DA] bg-[#F8F7F4] px-4 sm:px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${tone.dot}`} />
                      <h3 className="font-academic text-base sm:text-lg font-bold text-[#1E3A5F]">
                        {era.title}
                      </h3>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${tone.badge}`}
                    >
                      {era.period}
                    </span>
                  </div>

                  {/* Timeline Items */}
                  <div className="p-4 sm:p-5">
                    <div className="relative space-y-3 before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-px before:bg-[#E6E2DA]">
                      {era.events.map((ev: HistoryTimelineEvent) => {
                        const isExpanded = selectedEventId === ev.id;
                        return (
                          <div key={ev.id} className="relative pl-12">
                            {/* Symbolic Medallion Node */}
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedEventId(isExpanded ? '' : ev.id)
                              }
                              aria-label={`${ev.year} ${ev.title} detayını aç`}
                              className={`absolute left-0 top-1.5 flex h-10 w-10 items-center justify-center rounded-full border text-base transition cursor-pointer ${
                                isExpanded
                                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white shadow-xs scale-105'
                                  : 'border-[#E6E2DA] bg-white hover:border-[#9E7B2F]'
                              }`}
                            >
                              <span role="img" aria-hidden="true">
                                {ev.symbol}
                              </span>
                            </button>

                            {/* Event Card */}
                            <div
                              className={`rounded-xl border transition ${
                                isExpanded
                                  ? `border-[#1E3A5F]/35 bg-[#F8F7F4] border-l-[3px] ${tone.border}`
                                  : 'border-[#E6E2DA] bg-white hover:border-[#D5CFC4]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedEventId(isExpanded ? '' : ev.id)
                                }
                                className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer"
                              >
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <span className="rounded-md bg-[#EDF1F6] px-2 py-0.5 text-xs font-bold text-[#1E3A5F] tabular-nums">
                                    {ev.year}
                                  </span>
                                  <span className="text-sm font-bold text-[#1A1D21]">
                                    {ev.title}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {ev.examTrap && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                      <AlertTriangle className="h-3 w-3" />
                                      Tuzak
                                    </span>
                                  )}
                                  <span className="text-[11px] font-semibold text-[#686C74]">
                                    {isExpanded ? 'Gizle' : 'Detay'}
                                  </span>
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="border-t border-[#E6E2DA] px-4 py-3.5 space-y-3">
                                  <p className="text-xs sm:text-sm leading-relaxed text-[#1A1D21]">
                                    {ev.summary}
                                  </p>

                                  <div className="rounded-lg border border-[#E2D5B5] bg-[#F6F1E3] px-3.5 py-2.5 flex items-start gap-2">
                                    <Sparkles className="h-4 w-4 shrink-0 text-[#9E7B2F] mt-0.5" />
                                    <div className="text-xs sm:text-[13px] leading-relaxed text-[#1A1D21]">
                                      <span className="font-bold text-[#7A5C1B]">
                                        Sınav Kilit Bilgisi:{' '}
                                      </span>
                                      {ev.keyFact}
                                    </div>
                                  </div>

                                  {ev.examTrap && (
                                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-start gap-2">
                                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                                      <div className="text-xs sm:text-[13px] leading-relaxed text-rose-900">
                                        <span className="font-bold">
                                          ÖSYM Tuzağı:{' '}
                                        </span>
                                        {ev.examTrap}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          {/* SECTION 2: KİM KİMİ ETKİLEDİ? (NEDEN → SONUÇ KÖPRÜLERİ) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E7B2F]">
                  <GitBranch className="h-3.5 w-3.5" />
                  Dönemler Arası Bağlantılar
                </div>
                <h3 className="font-academic text-lg sm:text-xl font-bold text-[#1E3A5F]">
                  Kim Kimi Etkiledi? (Neden → Sonuç Köprüleri)
                </h3>
              </div>
              <span className="hidden sm:inline-block text-xs font-medium text-[#686C74] tabular-nums">
                {HISTORY_CAUSE_EFFECT_BRIDGES.length} temel zincir
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {HISTORY_CAUSE_EFFECT_BRIDGES.map((bridge) => (
                <article
                  key={bridge.id}
                  className="rounded-2xl border border-[#E6E2DA] bg-white p-4 sm:p-5 space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-academic text-base font-bold text-[#1E3A5F]">
                        {bridge.title}
                      </h4>
                      <span className="rounded-full bg-[#EDF1F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
                        {bridge.fromEra} → {bridge.toEra}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {bridge.steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="relative rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E3A5F] text-[10px] font-bold text-white tabular-nums">
                              {idx + 1}
                            </span>
                            {step.year && (
                              <span className="text-[10px] font-bold text-[#9E7B2F] tabular-nums">
                                {step.year}
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-[#1A1D21] leading-snug pt-0.5">
                            {step.label}
                          </div>
                          <p className="text-[11px] leading-relaxed text-[#52555A]">
                            {step.note}
                          </p>
                          {idx < bridge.steps.length - 1 && (
                            <ArrowRight
                              aria-hidden="true"
                              className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E7B2F] bg-white rounded-full p-0.5 border border-[#E6E2DA] z-10"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-l-[3px] border-[#9E7B2F] bg-[#F6F1E3]/70 rounded-r-lg px-3 py-2 text-xs leading-relaxed text-[#52555A]">
                    <span className="font-bold text-[#7A5C1B]">Sınav Yorumu: </span>
                    {bridge.examInsight}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* SECTION 3: ❌ KARIŞTIRILAN ↔ ✅ DOĞRU OLAN (TARİH TUZAK ÇİFTLERİ) */}
          <section className="space-y-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                Çeldirici Kalkanı
              </div>
              <h3 className="font-academic text-lg sm:text-xl font-bold text-[#1E3A5F]">
                ❌ Karıştırılan ↔ ✅ Doğru Olan (Tarih Tuzak Çiftleri)
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {HISTORY_TRAP_PAIRS.map((pair) => (
                <article
                  key={pair.id}
                  className="rounded-2xl border border-[#E6E2DA] bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#686C74]">
                      {pair.topic}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 space-y-1">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        Sık Karıştırılan
                      </div>
                      <div className="text-xs font-bold text-rose-950 leading-snug">
                        {pair.confusedTitle}
                      </div>
                      <p className="text-[11px] leading-relaxed text-rose-900">
                        {pair.confusedDetail}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 space-y-1">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Sınavda Doğru Olan
                      </div>
                      <div className="text-xs font-bold text-emerald-950 leading-snug">
                        {pair.correctTitle}
                      </div>
                      <p className="text-[11px] leading-relaxed text-emerald-900">
                        {pair.correctDetail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 text-[11px] text-[#52555A] pt-0.5">
                    <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#9E7B2F] mt-0.5" />
                    <span>
                      <strong className="text-[#1E3A5F]">Ayırt Etme İpucu: </strong>
                      {pair.tip}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* ================================================================= */
        /* TAB 2: ETKİLEŞİMLİ TÜRKİYE COĞRAFYA SVG ATLASI                    */
        /* ================================================================= */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* Interactive SVG Map Panel */}
          <div className="lg:col-span-8 rounded-2xl border border-[#E6E2DA] bg-white p-3.5 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Layers
                  className="h-4 w-4 shrink-0"
                  style={{ color: activeLayerMeta.accentHex }}
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#1E3A5F] truncate">
                    {activeLayerMeta.label}
                  </h3>
                  <p className="text-[11px] text-[#686C74]">
                    {activeLayerMeta.description}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#F8F7F4] border border-[#E6E2DA] px-2.5 py-0.5 text-[11px] font-semibold text-[#52555A] tabular-nums">
                {layerPins.length} odak noktası
              </span>
            </div>

            {/* Responsive Stylized Turkey SVG (viewBox 0 0 1000 440) */}
            <div className="relative overflow-hidden rounded-xl border border-[#E6E2DA] bg-[#EEF4F8] dark:bg-slate-900">
              <svg
                viewBox="0 0 1000 440"
                role="img"
                aria-label={`Türkiye Coğrafya Atlası — ${activeLayerMeta.label}`}
                className="w-full h-auto block select-none"
              >
                <defs>
                  <marker
                    id="arrow-cold"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
                  </marker>
                  <marker
                    id="arrow-warm"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#BE123C" />
                  </marker>
                </defs>

                {/* Subtle graticule lines */}
                <g stroke="#CBD5E1" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="4 4">
                  <line x1="0" y1="110" x2="1000" y2="110" />
                  <line x1="0" y1="220" x2="1000" y2="220" />
                  <line x1="0" y1="330" x2="1000" y2="330" />
                  <line x1="250" y1="0" x2="250" y2="440" />
                  <line x1="500" y1="0" x2="500" y2="440" />
                  <line x1="750" y1="0" x2="750" y2="440" />
                </g>

                {/* Sea Labels */}
                <g
                  fill="#64748B"
                  fillOpacity="0.65"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="2.5"
                >
                  <text x="480" y="48" textAnchor="middle">
                    KARADENİZ
                  </text>
                  <text x="44" y="252" textAnchor="middle" transform="rotate(-90 44 252)">
                    EGE DENİZİ
                  </text>
                  <text x="345" y="410" textAnchor="middle">
                    AKDENİZ
                  </text>
                </g>

                {/* 7 Region Tinted Polygons */}
                <g stroke="#94A3B8" strokeWidth="1" strokeLinejoin="round">
                  {/* 1. Marmara (Trakya + Güney Marmara) */}
                  <polygon
                    points="80,104 126,95 186,105 200,118 165,124 112,135 90,148 82,132"
                    fill="#E3EAF2"
                  />
                  <polygon
                    points="204,116 268,112 268,164 218,182 146,184 96,158 142,146 198,136"
                    fill="#E3EAF2"
                  />

                  {/* 2. Ege */}
                  <polygon
                    points="96,158 146,184 218,182 254,205 256,282 182,340 122,324 118,282 102,240 112,196"
                    fill="#EFE9D8"
                  />

                  {/* 3. Karadeniz */}
                  <polygon
                    points="268,112 332,94 408,76 478,70 538,104 612,114 692,116 748,104 810,94 790,136 690,152 572,158 468,142 356,144 268,164"
                    fill="#DDECE4"
                  />

                  {/* 4. İç Anadolu */}
                  <polygon
                    points="268,164 356,144 468,142 572,158 608,204 548,274 446,296 318,284 256,282 254,205 218,182"
                    fill="#F5EEDB"
                  />

                  {/* 5. Akdeniz */}
                  <polygon
                    points="182,340 256,282 318,284 446,296 548,274 584,308 558,342 534,378 516,352 492,332 448,346 388,370 328,342 280,342 246,368"
                    fill="#F3E5DE"
                  />

                  {/* 6. Güneydoğu Anadolu */}
                  <polygon
                    points="584,308 618,272 742,262 824,296 720,314 620,322 558,342"
                    fill="#F1E4D4"
                  />

                  {/* 7. Doğu Anadolu */}
                  <polygon
                    points="572,158 690,152 790,136 810,94 868,118 918,162 904,224 912,286 824,296 742,262 618,272 584,308 548,274 608,204"
                    fill="#E5E4F0"
                  />
                </g>

                {/* Crisp Outer Country Outline */}
                <g
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeOpacity="0.72"
                >
                  <polygon points="80,104 126,95 186,105 200,118 165,124 112,135 90,148 82,132" />
                  <polygon points="204,116 268,112 332,94 408,76 478,70 538,104 612,114 692,116 748,104 810,94 868,118 918,162 904,224 912,286 824,296 720,314 620,322 558,342 534,378 516,352 492,332 448,346 388,370 328,342 280,342 246,368 182,340 122,324 118,282 102,240 112,196 96,158 142,146 198,136" />
                </g>

                {/* Tuz Gölü & Van Gölü Silhouettes */}
                <ellipse
                  cx="404"
                  cy="238"
                  rx="13"
                  ry="18"
                  fill="#BBD7EA"
                  stroke="#6495B8"
                  strokeWidth="1"
                  transform="rotate(-14 404 238)"
                />
                <ellipse
                  cx="846"
                  cy="234"
                  rx="24"
                  ry="14"
                  fill="#BBD7EA"
                  stroke="#6495B8"
                  strokeWidth="1"
                  transform="rotate(-18 846 234)"
                />

                {/* Subtle Region Names (hidden in Kör Harita mode) */}
                {!blindMapMode && (
                  <g
                    fill="#1E3A5F"
                    fillOpacity="0.28"
                    fontSize="10"
                    fontWeight="700"
                    letterSpacing="0.8"
                    pointerEvents="none"
                  >
                    <text x="164" y="156" textAnchor="middle">
                      MARMARA
                    </text>
                    <text x="176" y="256" textAnchor="middle">
                      EGE
                    </text>
                    <text x="456" y="118" textAnchor="middle">
                      KARADENİZ
                    </text>
                    <text x="390" y="208" textAnchor="middle">
                      İÇ ANADOLU
                    </text>
                    <text x="366" y="330" textAnchor="middle">
                      AKDENİZ
                    </text>
                    <text x="698" y="294" textAnchor="middle">
                      GÜNEYDOĞU
                    </text>
                    <text x="748" y="200" textAnchor="middle">
                      DOĞU ANADOLU
                    </text>
                  </g>
                )}

                {/* KAYIP SAKAL Directional Wind Arrows when iklim-ruzgar layer is active */}
                {activeLayer === 'iklim-ruzgar' && (
                  <g>
                    {WIND_ARROWS.map((wind) => {
                      const isCold = wind.type === 'cold';
                      const isPicked = selectedWindId === wind.id;
                      const strokeColor = isCold ? '#1D4ED8' : '#BE123C';
                      return (
                        <g
                          key={wind.id}
                          onClick={() => setSelectedWindId(wind.id)}
                          className="cursor-pointer"
                        >
                          <line
                            x1={wind.x1}
                            y1={wind.y1}
                            x2={wind.x2}
                            y2={wind.y2}
                            stroke={strokeColor}
                            strokeWidth={isPicked ? '4' : '2.8'}
                            strokeLinecap="round"
                            markerEnd={isCold ? 'url(#arrow-cold)' : 'url(#arrow-warm)'}
                          />
                          {/* Generous invisible hit line */}
                          <line
                            x1={wind.x1}
                            y1={wind.y1}
                            x2={wind.x2}
                            y2={wind.y2}
                            stroke="transparent"
                            strokeWidth="20"
                          />
                          {!blindMapMode && (
                            <text
                              x={wind.labelX}
                              y={wind.labelY}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="800"
                              fill={strokeColor}
                            >
                              {wind.name}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Interactive Layer Pins with r=18 transparent mobile touch targets */}
                <g>
                  {layerPins.map((pin, idx) => {
                    const isSelected = selectedPin?.id === pin.id && !selectedWindId;
                    const labelWidth = Math.max(76, pin.shortLabel.length * 6.4 + 14);
                    const labelX = Math.min(
                      Math.max(pin.x - labelWidth / 2, 12),
                      988 - labelWidth
                    );
                    const labelY = pin.y > 330 ? pin.y - 31 : pin.y + 15;

                    return (
                      <g
                        key={pin.id}
                        role="button"
                        tabIndex={0}
                        aria-label={blindMapMode ? `Konum ${idx + 1}` : pin.title}
                        onClick={() => {
                          setSelectedPinId(pin.id);
                          setSelectedWindId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPinId(pin.id);
                            setSelectedWindId(null);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {/* Active halo */}
                        {isSelected && (
                          <circle
                            cx={pin.x}
                            cy={pin.y}
                            r="15"
                            fill={activeLayerMeta.accentHex}
                            fillOpacity="0.22"
                          />
                        )}

                        {/* Pin dot */}
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={isSelected ? '8.5' : '6.5'}
                          fill={isSelected ? '#1E3A5F' : activeLayerMeta.accentHex}
                          stroke="#FFFFFF"
                          strokeWidth="2.2"
                        />

                        {/* Number inside pin in Kör Harita mode */}
                        {blindMapMode && (
                          <text
                            x={pin.x}
                            y={pin.y + 3}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="800"
                            fill="#FFFFFF"
                            pointerEvents="none"
                          >
                            {idx + 1}
                          </text>
                        )}

                        {/* Label pill (hidden in Kör Harita mode) */}
                        {!blindMapMode && (
                          <g pointerEvents="none">
                            <rect
                              x={labelX}
                              y={labelY}
                              width={labelWidth}
                              height="19"
                              rx="5"
                              fill={isSelected ? '#1E3A5F' : '#FFFFFF'}
                              fillOpacity={isSelected ? '0.96' : '0.92'}
                              stroke={isSelected ? '#1E3A5F' : '#CBD5E1'}
                              strokeWidth="1"
                            />
                            <text
                              x={labelX + labelWidth / 2}
                              y={labelY + 12.8}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fill={isSelected ? '#FFFFFF' : '#1E293B'}
                            >
                              {pin.shortLabel}
                            </text>
                          </g>
                        )}

                        {/* Large transparent touch target (r="18") for mobile ergonomics */}
                        <circle cx={pin.x} cy={pin.y} r="18" fill="transparent" />
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>

            {/* Bottom Pin Quick-Chip Strip / KAYIP SAKAL Legend */}
            {activeLayer === 'iklim-ruzgar' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-bold text-blue-700">
                    <Wind className="h-3.5 w-3.5" />
                    KAYIP (Soğuk): Karayel • Yıldız • Poyraz
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-rose-700">
                    <Wind className="h-3.5 w-3.5" />
                    SAKAL (Sıcak): Samyeli • Kıble • Lodos
                  </span>
                </div>
                <span className="text-[11px] text-[#686C74]">
                  Okların üzerine dokunarak rüzgâr etkisini incele
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              {layerPins.map((pin, idx) => {
                const isSelected = selectedPin?.id === pin.id && !selectedWindId;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => {
                      setSelectedPinId(pin.id);
                      setSelectedWindId(null);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer tabular-nums ${
                      isSelected
                        ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                        : 'border-[#E6E2DA] bg-[#F8F7F4] text-[#52555A] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    {blindMapMode ? `Konum #${idx + 1}` : pin.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side / Bottom Interactive Detail Card */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#E6E2DA] bg-white p-5 space-y-4">
            {selectedWind ? (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      selectedWind.type === 'cold'
                        ? 'border-blue-200 bg-blue-50 text-blue-800'
                        : 'border-rose-200 bg-rose-50 text-rose-800'
                    }`}
                  >
                    <Wind className="h-3 w-3" />
                    {selectedWind.type === 'cold'
                      ? 'Kuzey Sektörlü • Soğuk Rüzgâr'
                      : 'Güney Sektörlü • Sıcak Rüzgâr'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedWindId(null)}
                    className="text-xs font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
                  >
                    Konuma Dön
                  </button>
                </div>

                <h3 className="font-academic text-xl font-bold text-[#1E3A5F]">
                  {selectedWind.name}
                </h3>

                <p className="text-sm leading-relaxed text-[#1A1D21]">
                  {selectedWind.effect}
                </p>

                <div className="rounded-xl border border-[#E2D5B5] bg-[#F6F1E3] p-3.5 text-xs leading-relaxed text-[#1A1D21]">
                  <span className="font-bold text-[#7A5C1B]">KAYIP SAKAL Kuralı: </span>
                  Türkiye Kuzey Yarım Küre’de yer aldığı için kuzeyden esen rüzgârlar
                  sıcaklığı düşürür, güneyden esenler artırır (enlem etkisi).
                </div>
              </div>
            ) : (
              selectedPin && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: activeLayerMeta.accentHex }}
                    >
                      <MapPin className="h-3 w-3" />
                      {selectedPin.badge}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStepPin(-1)}
                        aria-label="Önceki konum"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] text-[#52555A] hover:bg-[#F2EFE9] cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="px-1.5 text-xs font-bold text-[#686C74] tabular-nums">
                        {selectedPinIndex + 1}/{layerPins.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStepPin(1)}
                        aria-label="Sonraki konum"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E2DA] bg-[#F8F7F4] text-[#52555A] hover:bg-[#F2EFE9] cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-academic text-xl font-bold leading-snug text-[#1E3A5F]">
                      {selectedPin.title}
                    </h3>
                    {blindMapMode && (
                      <p className="text-[11px] font-semibold text-[#9E7B2F]">
                        Kör Harita modu aktif — haritada etiketler gizli, cevabı buradan
                        kontrol edebilirsin.
                      </p>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-[#1A1D21]">
                    {selectedPin.summary}
                  </p>

                  {selectedPin.mnemonic && (
                    <div className="rounded-xl border border-[#E2D5B5] bg-[#F6F1E3] p-3.5 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#7A5C1B]">
                        <KeyRound className="h-3.5 w-3.5" />
                        Hafıza Kodlaması
                      </div>
                      <p className="text-xs sm:text-[13px] font-medium leading-relaxed text-[#1A1D21]">
                        {selectedPin.mnemonic}
                      </p>
                    </div>
                  )}

                  {selectedPin.examTrap && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-rose-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        ÖSYM Sınav Tuzağı
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-rose-900">
                        {selectedPin.examTrap}
                      </p>
                    </div>
                  )}
                </>
              )
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
