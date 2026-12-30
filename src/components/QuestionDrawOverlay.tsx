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
    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar rounded-xl border border-[#E6E2DA] bg-[#F2EFE9]/80 px-2 py-1.5">
      <button
        type="button"
        onClick={() => onChangeTool('off')}
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
          tool === 'off'
            ? 'bg-[#1E3A5F] text-white'
            : 'text-[#525866] hover:bg-white'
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
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
          tool === 'pen'
            ? 'bg-[#1E3A5F] text-white'
            : 'text-[#525866] hover:bg-white'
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
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
          tool === 'highlighter'
            ? 'bg-[#9E7B2F] text-white'
            : 'text-[#525866] hover:bg-white'
        }`}
        title="Fosforlu kalemle vurgula"
      >
        <Highlighter className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Fosforlu</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTool(tool === 'eraser' ? 'off' : 'eraser')}
        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
          tool === 'eraser'
            ? 'bg-[#1E2430] text-white'
            : 'text-[#525866] hover:bg-white'
        }`}
        title="Silgi"
      >
        <Eraser className="h-3.5 w-3.5" />
      </button>

      {(tool === 'pen' || tool === 'highlighter') && (
        <div className="flex items-center gap-1 border-l border-[#E6E2DA] pl-2">
          {palette.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => onChangeColor(c.hex)}
              aria-label={c.label}
              title={c.label}
              className={`h-5 w-5 rounded-full border-2 transition cursor-pointer ${
                color === c.hex ? 'border-[#1E2430] scale-110' : 'border-white'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      )}

      {strokeCount > 0 && (
        <div className="flex items-center gap-1 border-l border-[#E6E2DA] pl-2">
          <button
            type="button"
            onClick={onUndo}
            className="rounded-lg p-1.5 text-[#525866] hover:bg-white hover:text-[#1E3A5F] cursor-pointer"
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
        <span className="ml-auto shrink-0 whitespace-nowrap px-1.5 text-[11px] text-[#686C74]">
          <span className="sm:hidden">2 parmak: kaydır</span>
          <span className="hidden sm:inline">Sağ tık: Kalem aç/kapat</span>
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

function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

export const QuestionDrawCanvas: React.FC<QuestionDrawCanvasProps> = ({
  tool,
  color,
  strokes,
  onAddStroke,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<DrawStroke | null>(null);
  const isTwoFingerScrollRef = useRef<boolean>(false);
  const lastMidYRef = useRef<number>(0);
  const lastMidXRef = useRef<number>(0);
  const toolRef = useRef<DrawTool>(tool);
  const colorRef = useRef<string>(color);
  const strokesRef = useRef<DrawStroke[]>(strokes);
  const onAddStrokeRef = useRef(onAddStroke);

  toolRef.current = tool;
  colorRef.current = color;
  strokesRef.current = strokes;
  onAddStrokeRef.current = onAddStroke;

  const renderAll = useCallback((extra?: DrawStroke | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const list = extra ? [...strokesRef.current, extra] : strokesRef.current;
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
  }, []);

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
  }, [strokes, renderAll]);

  // Native touch events: 1 finger draws, 2 fingers scroll smoothly without stray marks!
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getNormFromClient = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width))),
        y: Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height))),
      };
    };

    const getMid = (touches: TouchList) => ({
      x: (touches[0].clientX + touches[1].clientX) / 2,
      y: (touches[0].clientY + touches[1].clientY) / 2,
    });

    const onTouchStart = (e: TouchEvent) => {
      if (toolRef.current === 'off') return;

      if (e.touches.length >= 2) {
        // Switch immediately to two-finger scrolling and cancel any partial stroke
        isTwoFingerScrollRef.current = true;
        if (drawingRef.current) {
          drawingRef.current = null;
          renderAll();
        }
        const mid = getMid(e.touches);
        lastMidXRef.current = mid.x;
        lastMidYRef.current = mid.y;
        e.preventDefault();
        return;
      }

      if (e.touches.length === 1 && !isTwoFingerScrollRef.current) {
        e.preventDefault();
        const t = e.touches[0];
        const activeTool = toolRef.current;
        drawingRef.current = {
          tool: activeTool,
          color: colorRef.current,
          width: activeTool === 'highlighter' ? 18 : activeTool === 'eraser' ? 22 : 2.6,
          points: [getNormFromClient(t.clientX, t.clientY)],
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (toolRef.current === 'off') return;

      if (e.touches.length >= 2) {
        e.preventDefault();
        if (!isTwoFingerScrollRef.current) {
          isTwoFingerScrollRef.current = true;
          drawingRef.current = null;
          renderAll();
          const midInit = getMid(e.touches);
          lastMidXRef.current = midInit.x;
          lastMidYRef.current = midInit.y;
          return;
        }
        const mid = getMid(e.touches);
        const dx = lastMidXRef.current - mid.x;
        const dy = lastMidYRef.current - mid.y;
        lastMidXRef.current = mid.x;
        lastMidYRef.current = mid.y;

        const scrollParent = findScrollParent(canvas);
        if (scrollParent) {
          scrollParent.scrollTop += dy;
          scrollParent.scrollLeft += dx;
        } else {
          window.scrollBy(dx, dy);
        }
        return;
      }

      if (e.touches.length === 1 && drawingRef.current && !isTwoFingerScrollRef.current) {
        e.preventDefault();
        const t = e.touches[0];
        drawingRef.current.points.push(getNormFromClient(t.clientX, t.clientY));
        renderAll(drawingRef.current);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        if (isTwoFingerScrollRef.current) {
          isTwoFingerScrollRef.current = false;
          drawingRef.current = null;
          renderAll();
          return;
        }
        const s = drawingRef.current;
        drawingRef.current = null;
        if (s && s.points.length >= 2) {
          onAddStrokeRef.current(s);
        } else {
          renderAll();
        }
      }
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [renderAll]);

  // Desktop mouse / stylus support
  const getNormPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch' || tool === 'off' || e.button !== 0) return;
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
    if (e.pointerType === 'touch' || !drawingRef.current) return;
    e.preventDefault();
    drawingRef.current.points.push(getNormPoint(e));
    renderAll(drawingRef.current);
  };

  const finishPointerStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') return;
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
      onPointerUp={finishPointerStroke}
      onPointerCancel={finishPointerStroke}
      onPointerLeave={finishPointerStroke}
      className={`absolute inset-0 h-full w-full rounded-xl z-20 ${
        tool === 'off'
          ? 'pointer-events-none'
          : 'pointer-events-auto touch-none cursor-crosshair'
      }`}
    />
  );
};
