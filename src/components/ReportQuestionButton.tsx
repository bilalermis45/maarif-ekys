import React, { useState } from 'react';
import { CheckCircle2, Flag, Loader2, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ReportQuestionButtonProps {
  questionId: string;
  subjectId: string;
}

const REASONS = [
  { id: 'wrong_key', label: 'Hatalı Cevap' },
  { id: 'ambiguous', label: 'Muğlak Şık' },
  { id: 'weak', label: 'Zayıf Çeldirici' },
  { id: 'outdated', label: 'Güncel Değil' },
  { id: 'typo', label: 'Yazım / Biçim' },
];

export const ReportQuestionButton: React.FC<ReportQuestionButtonProps> = ({
  questionId,
  subjectId,
}) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('weak');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubmit = async () => {
    setBusy(true);
    setMsg('');
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        setStatus('err');
        setMsg('Bildirmek için önce giriş yapın.');
        return;
      }
      const { error } = await supabase.from('question_reports').insert({
        user_id: userId,
        question_id: questionId,
        subject_id: subjectId,
        reason,
        note: note.trim(),
      });
      if (error) throw error;
      setStatus('ok');
      setNote('');
      window.setTimeout(() => {
        setOpen(false);
        setStatus('idle');
      }, 1200);
    } catch (err) {
      setStatus('err');
      setMsg(err instanceof Error ? err.message : 'Gönderilemedi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setStatus('idle');
          setMsg('');
        }}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
        title="Bu soruyu Admin'e bildir"
      >
        <Flag className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Bildir</span>
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-40 w-64 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1E3A5F]">Soruyu Bildir</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReason(r.id)}
                className={`rounded-md px-2 py-1 text-[10px] font-bold transition cursor-pointer ${
                  reason === r.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Kısa not (isteğe bağlı)..."
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] focus:border-[#1E3A5F] focus:outline-none"
          />
          {status === 'ok' ? (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Admin kutusuna gönderildi!
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
            >
              {busy && <Loader2 className="h-3 w-3 animate-spin" />}
              Gönder
            </button>
          )}
          {status === 'err' && msg && (
            <p className="text-[10px] font-semibold text-rose-600">{msg}</p>
          )}
        </div>
      )}
    </div>
  );
};
