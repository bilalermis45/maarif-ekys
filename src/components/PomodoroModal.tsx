import React, { useEffect, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';

interface PomodoroModalProps {
  open: boolean;
  onClose: () => void;
}

export const PomodoroModal: React.FC<PomodoroModalProps> = ({ open, onClose }) => {
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [completed, setCompleted] = useState<number>(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (phase === 'focus') {
            setCompleted((c) => c + 1);
            setPhase('break');
            return 5 * 60;
          }
          setPhase('focus');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase]);

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const total = phase === 'focus' ? 25 * 60 : 5 * 60;
  const pct = Math.round(((total - secondsLeft) / total) * 100);

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 w-72 rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
      <div
        className={`flex items-center justify-between px-4 py-2.5 text-white ${
          phase === 'focus' ? 'bg-[#1E3A5F]' : 'bg-emerald-700'
        }`}
      >
        <div className="flex items-center gap-1.5 text-xs font-bold">
          {phase === 'focus' ? (
            <Timer className="h-4 w-4 text-[#F3DE9A]" />
          ) : (
            <Coffee className="h-4 w-4" />
          )}
          {phase === 'focus' ? 'Odak Seansı (25 dk)' : 'Kısa Mola (5 dk)'}
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 hover:bg-white/15 cursor-pointer"
          aria-label="Kapat"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-4 text-center space-y-3">
        <div className="font-mono text-4xl font-black tracking-tight text-[#1E3A5F] tabular-nums">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              phase === 'focus' ? 'bg-[#C9A227]' : 'bg-emerald-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-4 py-2 text-xs font-bold text-white hover:bg-[#162C49] cursor-pointer"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Duraklat' : 'Başlat'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(phase === 'focus' ? 25 * 60 : 5 * 60);
            }}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Sıfırla"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-semibold text-slate-500">
          <button
            onClick={() => {
              setRunning(false);
              const next = phase === 'focus' ? 'break' : 'focus';
              setPhase(next);
              setSecondsLeft(next === 'focus' ? 25 * 60 : 5 * 60);
            }}
            className="text-[#1E3A5F] hover:underline cursor-pointer"
          >
            {phase === 'focus' ? 'Molaya Geç' : 'Odağa Geç'}
          </button>
          <span>Tamamlanan: {completed} seans</span>
        </div>
      </div>
    </div>
  );
};
