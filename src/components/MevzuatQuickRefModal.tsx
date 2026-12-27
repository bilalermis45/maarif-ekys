import React, { useMemo, useState } from 'react';
import { Scale, Search, X } from 'lucide-react';
import { MEVZUAT_QUICK_REF } from '../data/mevzuatQuickRef';

interface MevzuatQuickRefModalProps {
  open: boolean;
  onClose: () => void;
}

export const MevzuatQuickRefModal: React.FC<MevzuatQuickRefModalProps> = ({
  open,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'sure' | 'yetki' | 'oran'>('all');
  const [lawFilter, setLawFilter] = useState<string>('all');

  const laws = useMemo(
    () => Array.from(new Set(MEVZUAT_QUICK_REF.map((r) => r.kanun))),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return MEVZUAT_QUICK_REF.filter((row) => {
      if (catFilter !== 'all' && row.kategori !== catFilter) return false;
      if (lawFilter !== 'all' && row.kanun !== lawFilter) return false;
      if (!q) return true;
      return `${row.kanun} ${row.konu} ${row.deger} ${row.merci} ${row.tuzak}`
        .toLocaleLowerCase('tr-TR')
        .includes(q);
    });
  }, [query, catFilter, lawFilter]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6 backdrop-blur-[2px]">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-[#1E3A5F] to-[#274B7A] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Scale className="h-5 w-5 text-[#F3DE9A]" />
            </div>
            <div>
              <h2 className="font-academic text-lg font-bold leading-tight">
                Mevzuat Süre, Oran &amp; Yetki Hızlı Tekrar Tablosu
              </h2>
              <p className="text-xs text-slate-200">
                EKYS&apos;de en çok karıştırılan gün, ay, oran ve yetkili merci karşılaştırmaları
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
              placeholder="Süre, kanun, merci veya anahtar kelime ara (ör: 30 gün, itiraz, vali, savunma)..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'Tümü'],
                ['sure', 'Süreler'],
                ['yetki', 'Yetkili Merci'],
                ['oran', 'Sayı & Oran'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setCatFilter(id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                  catFilter === id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-slate-300" />
            <select
              value={lawFilter}
              onChange={(e) => setLawFilter(e.target.value)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="all">Tüm Kanunlar</option>
              {laws.map((l) => (
                <option key={l} value={l}>
                  {l === 'Anayasa' ? 'T.C. Anayasası' : `${l} Sayılı Kanun`}
                </option>
              ))}
            </select>
            <span className="ml-auto text-xs font-medium text-slate-500">
              {filtered.length} kayıt
            </span>
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filtered.map((row, idx) => (
              <div
                key={`${row.kanun}-${idx}`}
                className="rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-[#1E3A5F]/40 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center rounded-md bg-[#EEF2F7] px-2 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                    {row.kanun === 'Anayasa' ? 'Anayasa' : `${row.kanun} s.K.`}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      row.kategori === 'sure'
                        ? 'bg-amber-100 text-amber-800'
                        : row.kategori === 'yetki'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {row.kategori === 'sure' ? 'Süre' : row.kategori === 'yetki' ? 'Yetki' : 'Oran'}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold text-slate-900">{row.konu}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="rounded-lg bg-[#FBF6E6] px-2.5 py-1 font-bold text-[#8E6F10] border border-[#E8D595]">
                    {row.deger}
                  </span>
                  <span className="text-slate-600">
                    <strong>Merci:</strong> {row.merci}
                  </span>
                </div>
                <div className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] leading-relaxed text-slate-600">
                  <strong className="text-rose-700">Sınav Tuzağı:</strong> {row.tuzak}
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">
              Arama kriterinize uygun mevzuat kaydı bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
