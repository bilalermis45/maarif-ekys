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
          className="font-bold text-[#1E3A5F] underline decoration-[#C9A227] decoration-2 underline-offset-3"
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
    <div className={`space-y-2 leading-relaxed ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const isPremise = /^(I{1,3}|IV|V)\.\s/.test(trimmed);
        return (
          <p
            key={idx}
            className={
              isPremise
                ? 'pl-4 border-l-2 border-[#C9A227]/70 text-slate-800 bg-[#FBF6E6]/40 py-1 pr-3 rounded-r'
                : 'text-slate-900'
            }
          >
            {renderInlineBold(line, idx)}
          </p>
        );
      })}
    </div>
  );
};
