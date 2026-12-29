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
    <div
      className={`fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 lg:bottom-6 lg:right-6 z-40 w-72 rounded-2xl border border-[#E6E2DA] border-t-[3px] bg-white shadow-[0_8px_24px_rgba(24,24,27,0.08)] overflow-hidden ${
        phase === 'focus' ? 'border-t-[#1E3A5F]' : 'border-t-emerald-600'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#E6E2DA] bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#1A1D21]">
          {phase === 'focus' ? (
            <Timer className="h-4 w-4 text-[#1E3A5F]" />
          ) : (
            <Coffee className="h-4 w-4 text-emerald-600" />
          )}
          {phase === 'focus' ? 'Odak Seansı (25 dk)' : 'Kısa Mola (5 dk)'}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-[#686C74] hover:bg-[#F2EFE9] hover:text-[#1A1D21] transition cursor-pointer"
          aria-label="Kapat"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-4 text-center space-y-3">
        <div className="font-mono text-4xl font-bold tracking-tight text-[#1E3A5F] tabular-nums">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
          <div
            className={`h-full rounded-full transition-all ${
              phase === 'focus' ? 'bg-[#9E7B2F]' : 'bg-emerald-600'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-4 py-2 text-xs font-bold text-white hover:bg-[#162C49] transition cursor-pointer"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Duraklat' : 'Başlat'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(phase === 'focus' ? 25 * 60 : 5 * 60);
            }}
            aria-label="Sıfırla"
            className="rounded-xl border border-[#E6E2DA] bg-white p-2 text-[#52555A] hover:bg-[#F8F7F4] transition cursor-pointer"
            title="Sıfırla"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-[#E6E2DA] pt-2.5 text-[11px] font-semibold text-[#686C74]">
          <button
            type="button"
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
          <span className="tabular-nums">Tamamlanan: {completed} seans</span>
        </div>
      </div>
    </div>
  );
};
