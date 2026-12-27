import React, { useCallback, useEffect, useRef } from 'react';
import {
  Eraser,
  Highlighter,
  MousePointer2,
  PenTool,
  Trash2,
  Undo2,
} from 'lucide-react';

export type DrawTool = 'off' | 'pen' | 'highlighter' | 'eraser';

export interface DrawStroke {
  tool: 'pen' | 'highlighter' | 'eraser';
  color: string;
  width: number;
  points: { x: number; y: number }[]; // normalized 0..1 coordinates
}

interface DrawToolbarProps {
  tool: DrawTool;
  color: string;
  strokeCount: number;
  onChangeTool: (tool: DrawTool) => void;
  onChangeColor: (color: string) => void;
  onUndo: () => void;
  onClear: () => void;
}

const PEN_COLORS = [
  { hex: '#1E3A5F', label: 'Lacivert' },
  { hex: '#DC2626', label: 'Kırmızı' },
  { hex: '#059669', label: 'Yeşil' },
];

const HIGHLIGHT_COLORS = [
  { hex: '#FACC15', label: 'Sarı' },
  { hex: '#FB7185', label: 'Pembe' },
  { hex: '#38BDF8', label: 'Mavi' },
];

export const QuestionDrawToolbar: React.FC<DrawToolbarProps> = ({
  tool,
  color,
  strokeCount,
  onChangeTool,
  onChangeColor,
  onUndo,
  onClear,
}) => {
  const palette = tool === 'highlighter' ? HIGHLIGHT_COLORS : PEN_COLORS;

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-1.5">
      <button
        type="button"
        onClick={() => onChangeTool('off')}
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
          tool === 'off'
            ? 'bg-[#1E3A5F] text-white shadow-2xs'
            : 'text-slate-600 hover:bg-white'
        }`}
        title="Seçim modu (şıklara tıkla)"
      >
        <MousePointer2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Seç</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onChangeTool(tool === 'pen' ? 'off' : 'pen');
          if (!PEN_COLORS.some((c) => c.hex === color)) {
            onChangeColor(PEN_COLORS[0].hex);
          }
        }}
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
          tool === 'pen'
            ? 'bg-[#1E3A5F] text-white shadow-2xs'
            : 'text-slate-600 hover:bg-white'
        }`}
        title="Altını çiz (Kalem)"
      >
        <PenTool className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Kalem</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onChangeTool(tool === 'highlighter' ? 'off' : 'highlighter');
          if (!HIGHLIGHT_COLORS.some((c) => c.hex === color)) {
            onChangeColor(HIGHLIGHT_COLORS[0].hex);
          }
        }}
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
          tool === 'highlighter'
            ? 'bg-[#C9A227] text-slate-950 shadow-2xs'
            : 'text-slate-600 hover:bg-white'
        }`}
        title="Fosforlu kalemle vurgula"
      >
        <Highlighter className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Fosforlu</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTool(tool === 'eraser' ? 'off' : 'eraser')}
        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition cursor-pointer ${
          tool === 'eraser'
            ? 'bg-slate-800 text-white shadow-2xs'
            : 'text-slate-600 hover:bg-white'
        }`}
        title="Silgi"
      >
        <Eraser className="h-3.5 w-3.5" />
      </button>

      {(tool === 'pen' || tool === 'highlighter') && (
        <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
          {palette.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => onChangeColor(c.hex)}
              aria-label={c.label}
              title={c.label}
              className={`h-5 w-5 rounded-full border-2 transition cursor-pointer ${
                color === c.hex ? 'border-slate-900 scale-110' : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      )}

      {strokeCount > 0 && (
        <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
          <button
            type="button"
            onClick={onUndo}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-[#1E3A5F] cursor-pointer"
            title="Son çizgiyi geri al"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
            title="Bu sorudaki çizimleri temizle"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {tool !== 'off' && (
        <span className="ml-auto text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2 py-0.5">
          Çizim Aktif
        </span>
      )}
    </div>
  );
};

interface QuestionDrawCanvasProps {
  tool: DrawTool;
  color: string;
  strokes: DrawStroke[];
  onAddStroke: (stroke: DrawStroke) => void;
}

export const QuestionDrawCanvas: React.FC<QuestionDrawCanvasProps> = ({
  tool,
  color,
  strokes,
  onAddStroke,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<DrawStroke | null>(null);

  const renderAll = useCallback(
    (extra?: DrawStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const list = extra ? [...strokes, extra] : strokes;
      for (const s of list) {
        if (s.points.length < 2) continue;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (s.tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.strokeStyle = 'rgba(0,0,0,1)';
          ctx.lineWidth = s.width * (window.devicePixelRatio || 1);
        } else if (s.tool === 'highlighter') {
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 0.36;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width * (window.devicePixelRatio || 1);
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width * (window.devicePixelRatio || 1);
        }

        ctx.beginPath();
        ctx.moveTo(s.points[0].x * w, s.points[0].y * h);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x * w, s.points[i].y * h);
        }
        ctx.stroke();
        ctx.restore();
      }
    },
    [strokes]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      renderAll();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [renderAll]);

  useEffect(() => {
    renderAll();
  }, [renderAll]);

  const getNormPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'off') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormPoint(e);
    drawingRef.current = {
      tool,
      color,
      width: tool === 'highlighter' ? 18 : tool === 'eraser' ? 22 : 2.6,
      points: [pt],
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const pt = getNormPoint(e);
    drawingRef.current.points.push(pt);
    renderAll(drawingRef.current);
  };

  const finishStroke = () => {
    const s = drawingRef.current;
    drawingRef.current = null;
    if (s && s.points.length >= 2) {
      onAddStroke(s);
    } else {
      renderAll();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      onPointerLeave={finishStroke}
      className={`absolute inset-0 h-full w-full rounded-xl z-20 ${
        tool === 'off'
          ? 'pointer-events-none'
          : 'pointer-events-auto touch-none cursor-crosshair'
      }`}
    />
  );
};
