import type { ReactNode } from 'react';
import { M, MathText } from '../lib/math';

export function Slider({
  label,
  en,
  value,
  min,
  max,
  step = 0.1,
  onChange,
  unit = '',
  digits = 2,
}: {
  label: string;
  en?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  unit?: string;
  digits?: number;
}) {
  return (
    <label className="block select-none">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="label-si">
          {label}
          {en && <span className="ml-1 font-serifSi italic text-[10px] text-teal/70">({en})</span>}
        </span>
        <span className="num">
          {Number.isInteger(value) ? value : value.toFixed(digits)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        className="input-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </label>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: { id: T; label: string; en?: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-1 rounded-xl border border-white/10 bg-black/20 p-1 ${className}`}>
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
            value === o.id ? 'bg-ember/20 text-ember shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
          title={o.en}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stat({
  label,
  value,
  unit,
  tone = 'default',
}: {
  label: ReactNode;
  value: string;
  unit?: string;
  tone?: 'default' | 'ember' | 'teal' | 'rose';
}) {
  const tones = {
    default: 'text-slate-100',
    ember: 'text-ember',
    teal: 'text-teal',
    rose: 'text-rose-400',
  } as const;
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 px-2.5 py-2">
      <div className="label-si">{label}</div>
      <div className={`num mt-0.5 text-sm font-semibold ${tones[tone]}`}>
        {value}
        {unit && <span className="ml-1 text-[10px] font-normal opacity-60">{unit}</span>}
      </div>
    </div>
  );
}

export function Card({ title, children, right, action }: { title: ReactNode; children: ReactNode; right?: ReactNode; action?: () => void }) {
  return (
    <section className="panel p-3 sm:p-4">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3
          className={`text-sm font-semibold text-slate-100 ${action ? 'cursor-pointer hover:text-ember' : ''}`}
          onClick={action}
        >
          {title}
        </h3>
        {right}
      </header>
      {children}
    </section>
  );
}

export function Formula({ tex, block = true }: { tex: string; block?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-slate-100">
      <M tex={tex} block={block} />
    </div>
  );
}

export function TipList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2 text-[11.5px] leading-relaxed text-slate-400">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ember/70" />
          <MathText text={t} />
        </li>
      ))}
    </ul>
  );
}

export function Bullet({ children }: { children: string }) {
  return (
    <li className="flex gap-2 text-[12.5px] leading-relaxed text-slate-300">
      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ember" />
      <MathText text={children} />
    </li>
  );
}
