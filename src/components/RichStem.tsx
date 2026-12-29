import React from 'react';

interface RichStemProps {
  text: string;
  className?: string;
}

function renderInlineBold(line: string, lineIdx: number): React.ReactNode {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return (
        <strong
          key={`${lineIdx}-${idx}`}
          className="font-semibold text-[#1A1D21] underline decoration-slate-400 underline-offset-4"
        >
          {inner}
        </strong>
      );
    }
    return <React.Fragment key={`${lineIdx}-${idx}`}>{part}</React.Fragment>;
  });
}

export const RichStem: React.FC<RichStemProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  return (
    <div className={`space-y-2.5 leading-[1.72] text-[#1E2430] ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const premiseMatch = trimmed.match(/^((?:I{1,3}|IV|V)\.)\s+(.*)$/);
        if (premiseMatch) {
          return (
            <div
              key={idx}
              className="flex items-start border-l-2 border-[#E6E2DA] pl-3.5 text-[#1E2430]"
            >
              <span className="w-7 shrink-0 font-semibold text-[#1E3A5F] tabular-nums">
                {premiseMatch[1]}
              </span>
              <span className="flex-1">{renderInlineBold(premiseMatch[2], idx)}</span>
            </div>
          );
        }
        return (
          <p key={idx} className="text-[#1E2430]">
            {renderInlineBold(line, idx)}
          </p>
        );
      })}
    </div>
  );
};
