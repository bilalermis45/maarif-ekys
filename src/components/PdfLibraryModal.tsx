import React from 'react';
import { BookOpen, Download, ExternalLink, FileText, X } from 'lucide-react';

interface PdfLibraryModalProps {
  open: boolean;
  onClose: () => void;
}

const PDF_BOOKS = [
  {
    id: 'cep-ozeti',
    code: 'CEP ÖZETİ',
    title: '2027 MEB-EKYS Son Hafta Altın Özet Kitapçığı',
    subtitle: 'Tüm 5 dersin en çok çıkan süre, oran, yeter sayı, 7528 ÖMK, TYMM, EB kuramları, İnkılap kronoloji ve 22 UNESCO özeti.',
    pages: '12 Sayfa • A4 Dikey',
    size: '747 KB',
    url: './pdf/ekys-2027-cep-ozeti.pdf',
    badgeClass: 'bg-rose-700 text-white',
  },
  {
    id: 'tymm',
    code: '16 HARİTA',
    title: 'Türkiye Yüzyılı Maarif Modeli (TYMM)',
    subtitle: 'Temel yaklaşım, 10 özellik çarkı, KB1–3, 21 eğilim, SDB, Değerler, OB1–9, UDL, OTP ve KGRP.',
    pages: '18 Sayfa • A4 Yatay',
    size: '1.68 MB',
    url: './pdf/tymm-16-kavram-haritasi.pdf',
    badgeClass: 'bg-[#1E3A5F] text-[#F3DE9A]',
  },
  {
    id: 'mevzuat',
    code: '16 HARİTA',
    title: 'Mevzuat (10 Kanun & 1 Sayılı CBK)',
    subtitle: 'Anayasa, 657 DMK, 222, 1739, 3071, 4483, 4688, 5018, 5442, CBK-1 + Dev Süre/Oran Posteri.',
    pages: '18 Sayfa • A4 Yatay',
    size: '1.54 MB',
    url: './pdf/mevzuat-16-kavram-haritasi.pdf',
    badgeClass: 'bg-[#C9A227] text-slate-950',
  },
  {
    id: 'karma',
    code: '23 HARİTA',
    title: 'Eğitim Bilimleri • İnkılap • Genel Kültür',
    subtitle: '8 EB + 7 İnkılap Tarihi + 8 Genel Kültür haritası — 55/55 tam görsel çalışma arşivi.',
    pages: '25 Sayfa • A4 Yatay',
    size: '1.77 MB',
    url: './pdf/ekys-karma-23-kavram-haritasi.pdf',
    badgeClass: 'bg-emerald-700 text-white',
  },
];

export const PdfLibraryModal: React.FC<PdfLibraryModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-[#1E3A5F] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C9A227] text-slate-950">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-academic text-base font-bold leading-tight">
                Görsel Kavram Haritası PDF Kütüphanesi
              </h2>
              <p className="text-[11px] text-slate-200">
                55/55 Harita + Son Hafta Cep Özeti • 4 Kitapçık • 73 Sayfa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {PDF_BOOKS.map((book) => (
            <div
              key={book.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 hover:border-[#1E3A5F]/40 transition"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#1E3A5F]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${book.badgeClass}`}>
                      {book.code}
                    </span>
                    <span className="text-sm font-bold text-[#1E3A5F]">{book.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{book.subtitle}</p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">
                    {book.pages} • {book.size}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={book.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#1E3A5F] hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Aç
                </a>
                <a
                  href={book.url}
                  download
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A5F] px-3 py-2 text-xs font-bold text-white hover:bg-[#162C49]"
                >
                  <Download className="h-3.5 w-3.5" /> İndir
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
