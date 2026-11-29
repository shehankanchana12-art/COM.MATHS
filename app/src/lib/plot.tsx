import { useEffect, useRef, useState } from 'react';

export type PlotEnv = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** world -> screen */
  sx: (x: number) => number;
  sy: (y: number) => number;
  /** screen -> world */
  wx: (px: number) => number;
  wy: (py: number) => number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  /** pixels per world unit (x) */
  ux: number;
  uy: number;
  axes: (opts?: { grid?: boolean; labels?: boolean }) => void;
  line: (pts: [number, number][], color: string, width?: number, dash?: number[]) => void;
  point: (x: number, y: number, color: string, r?: number) => void;
  arrow: (x1: number, y1: number, x2: number, y2: number, color: string, width?: number) => void;
  text: (x: number, y: number, s: string, color?: string, dx?: number, dy?: number) => void;
  label: (s: string, px: number, py: number, color?: string) => void;
};

type Props = {
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  height?: number;
  draw: (env: PlotEnv) => void;
  onDrag?: (x: number, y: number) => void;
  onDragStart?: (x: number, y: number) => void;
  className?: string;
  /** world coordinates of a draggable handle; enables pointer capture */
  cursor?: 'crosshair' | 'grab';
};

const COLORS = {
  grid: 'rgba(255,255,255,0.06)',
  axis: 'rgba(255,255,255,0.35)',
  ember: '#f59e0b',
  teal: '#2dd4bf',
  rose: '#fb7185',
  sky: '#38bdf8',
  violet: '#a78bfa',
  lime: '#a3e635',
};

export function PlotCanvas({
  xMin = -6,
  xMax = 6,
  yMin = -4,
  yMax = 4,
  height = 340,
  draw,
  onDrag,
  onDragStart,
  className = '',
  cursor = 'crosshair',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [dragging, setDragging] = useState(false);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(240, el.clientWidth)));
    ro.observe(el);
    setW(Math.max(240, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.maxWidth = '100%';
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, height);

    const pad = 6;
    const plotW = w - pad * 2;
    const plotH = height - pad * 2;
    const ux = plotW / (xMax - xMin);
    const uy = plotH / (yMax - yMin);
    const sx = (x: number) => pad + (x - xMin) * ux;
    const sy = (y: number) => pad + (yMax - y) * uy;
    const wx = (px: number) => xMin + (px - pad) / ux;
    const wy = (py: number) => yMax - (py - pad) / uy;

    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, plotW, plotH);
    ctx.clip();

    const stepFor = (span: number) => {
      const raw = span / 9;
      const mag = Math.pow(10, Math.floor(Math.log10(raw)));
      const m = raw / mag;
      return (m > 5 ? 10 : m > 2 ? 5 : m > 1 ? 2 : 1) * mag;
    };

    const axes: PlotEnv['axes'] = ({ grid = true, labels = true } = {}) => {
      const stepX = stepFor(xMax - xMin);
      const stepY = stepFor(yMax - yMin);
      if (grid) {
        ctx.strokeStyle = COLORS.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) {
          ctx.moveTo(sx(x), pad);
          ctx.lineTo(sx(x), pad + plotH);
        }
        for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) {
          ctx.moveTo(pad, sy(y));
          ctx.lineTo(pad + plotW, sy(y));
        }
        ctx.stroke();
      }
      ctx.strokeStyle = COLORS.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (yMin < 0 && yMax > 0) {
        ctx.moveTo(pad, sy(0));
        ctx.lineTo(pad + plotW, sy(0));
      }
      if (xMin < 0 && xMax > 0) {
        ctx.moveTo(sx(0), pad);
        ctx.lineTo(sx(0), pad + plotH);
      }
      ctx.stroke();
      if (labels) {
        ctx.fillStyle = 'rgba(226,232,240,0.5)';
        ctx.font = '10px JetBrains Mono, monospace';
        const dy = Math.min(Math.max(sy(0) + 12, pad + 12), pad + plotH - 4);
        for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) {
          if (Math.abs(x) < 1e-9) continue;
          ctx.fillText(fmtTick(x), sx(x) - 8, dy);
        }
        const dx = Math.min(Math.max(sx(0) + 5, pad + 4), pad + plotW - 26);
        for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) {
          if (Math.abs(y) < 1e-9) continue;
          ctx.fillText(fmtTick(y), dx, sy(y) - 4);
        }
      }
    };

    const line: PlotEnv['line'] = (pts, color, width = 2, dash) => {
      if (!pts.length) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.setLineDash(dash || []);
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y))));
      ctx.stroke();
      ctx.restore();
    };

    const point: PlotEnv['point'] = (x, y, color, r = 4) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = '#0b1120';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx(x), sy(y), r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const arrow: PlotEnv['arrow'] = (x1, y1, x2, y2, color, width = 2) => {
      const px1 = sx(x1),
        py1 = sy(y1),
        px2 = sx(x2),
        py2 = sy(y2);
      const ang = Math.atan2(py2 - py1, px2 - px1);
      const head = Math.min(11, Math.hypot(px2 - px1, py2 - py1) * 0.4);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(px1, py1);
      ctx.lineTo(px2, py2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px2, py2);
      ctx.lineTo(px2 - head * Math.cos(ang - 0.4), py2 - head * Math.sin(ang - 0.4));
      ctx.lineTo(px2 - head * Math.cos(ang + 0.4), py2 - head * Math.sin(ang + 0.4));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const text: PlotEnv['text'] = (x, y, s, color = '#e2e8f0', dx = 6, dy = -6) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText(s, sx(x) + dx, sy(y) + dy);
      ctx.restore();
    };

    const label: PlotEnv['label'] = (s, px, py, color = '#e2e8f0') => {
      ctx.save();
      ctx.fillStyle = 'rgba(11,17,32,0.75)';
      const tw = ctx.measureText(s).width;
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillRect(px - 3, py - 11, tw + 8, 15);
      ctx.fillStyle = color;
      ctx.fillText(s, px, py);
      ctx.restore();
    };

    try {
      drawRef.current({ ctx, w, h: height, sx, sy, wx, wy, xMin, xMax, yMin, yMax, ux, uy, axes, line, point, arrow, text, label });
    } catch (e) {
      console.error(e);
    }
    ctx.restore();
  }, [w, height, xMin, xMax, yMin, yMax, draw]);

  const evtWorld = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pad = 6;
    const plotW = rect.width - pad * 2;
    const plotH = rect.height - pad * 2;
    const x = xMin + ((e.clientX - rect.left - pad) / plotW) * (xMax - xMin);
    const y = yMax - ((e.clientY - rect.top - pad) / plotH) * (yMax - yMin);
    return { x, y };
  };

  return (
    <div ref={wrapRef} className={`relative w-full max-w-full overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ cursor: dragging ? 'grabbing' : cursor, touchAction: 'none' }}
        onPointerDown={(e) => {
          if (!onDrag) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = evtWorld(e);
          setDragging(true);
          onDragStart?.(p.x, p.y);
          onDrag(p.x, p.y);
        }}
        onPointerMove={(e) => {
          if (!dragging || !onDrag) return;
          const p = evtWorld(e);
          onDrag(p.x, p.y);
        }}
        onPointerUp={(e) => {
          setDragging(false);
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            /* noop */
          }
        }}
      />
    </div>
  );
}

function fmtTick(v: number) {
  if (Math.abs(v) >= 1000) return v.toExponential(0);
  const r = Math.round(v * 100) / 100;
  return String(r);
}

export const C = COLORS;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
