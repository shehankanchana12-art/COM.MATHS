import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { sample, nf } from '../../lib/mathUtils';

const FUNCS = [
  {
    id: 'poly',
    label: '(x²−4)/(x−2)',
    tex: '\\lim_{x\\to2}\\frac{x^2-4}{x-2}',
    f: (x: number) => (x === 2 ? NaN : (x * x - 4) / (x - 2)),
    g: (x: number) => x + 2,
    a: 2,
    lim: '4',
    note: 'සාධක කර $(x-2)$ ඉවත් කරන්න.',
  },
  {
    id: 'sin',
    label: 'sin x / x',
    tex: '\\lim_{x\\to0}\\frac{\\sin x}{x}',
    f: (x: number) => (Math.abs(x) < 1e-12 ? NaN : Math.sin(x) / x),
    g: () => 1,
    a: 0,
    lim: '1',
    note: '$x$ රේඩියන් විය යුතුය.',
  },
  {
    id: 'sqrt',
    label: '(√(x+1)−1)/x',
    tex: '\\lim_{x\\to0}\\frac{\\sqrt{x+1}-1}{x}',
    f: (x: number) => (Math.abs(x) < 1e-12 ? NaN : (Math.sqrt(x + 1) - 1) / x),
    g: () => 0.5,
    a: 0,
    lim: '\\tfrac12',
    note: 'කරණී සංයුක්තයෙන් ගුණ කරන්න.',
  },
  {
    id: 'cos',
    label: '(1−cos x)/x²',
    tex: '\\lim_{x\\to0}\\frac{1-\\cos x}{x^2}',
    f: (x: number) => (Math.abs(x) < 1e-12 ? NaN : (1 - Math.cos(x)) / (x * x)),
    g: () => 0.5,
    a: 0,
    lim: '\\tfrac12',
    note: '$1-\\cos x\\approx x^2/2$ ලෙස සිතන්න.',
  },
];

export default function LimitsLab({ onStudy }: { onStudy: () => void }) {
  const [id, setId] = useState('poly');
  const fn = FUNCS.find((f) => f.id === id)!;
  const [h, setH] = useState(0.5); // approach distance

  const left = fn.f(fn.a - h);
  const right = fn.f(fn.a + h);
  const spread = Math.abs((left || 0) - (right || 0));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented value={id} onChange={setId} options={FUNCS.map((f) => ({ id: f.id, label: f.label }))} />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Card title="ශ්‍රිතය හා සීමාව">
          <PlotCanvas
            xMin={fn.a - 3}
            xMax={fn.a + 3}
            yMin={Math.min(-2, (fn.f(fn.a - 0.6) || 0) - 1)}
            yMax={Math.max(6, (fn.f(fn.a + 0.6) || 0) + 1)}
            height={290}
            draw={({ axes, line, point, text }) => {
              axes();
              sample(fn.f, fn.a - 3, fn.a + 3, 700).forEach((seg) => line(seg, C.sky, 2.4));
              // hole at the limit point
              const limY = fn.id === 'poly' ? fn.a + 2 : fn.id === 'sin' ? 1 : 0.5;
              point(fn.a, limY, '#0b1120', 4.5);
              // approach markers
              point(fn.a - h, left, C.teal, 4);
              point(fn.a + h, right, C.ember, 4);
              text(fn.a - h, left, `${nf(left, 3)}`, C.teal, 6, -8);
              text(fn.a + h, right, `${nf(right, 3)}`, C.ember, 6, -8);
              // dashed vertical line to the hole
              line([
                [fn.a, 0],
                [fn.a, limY],
              ], 'rgba(255,255,255,0.25)', 1, [4, 4]);
            }}
          />
          <div className="mt-3">
            <Slider label="a වෙත ළඟා වන දුර (h)" value={h} min={0.01} max={1.5} step={0.01} onChange={setH} digits={2} />
          </div>
        </Card>

        <div className="space-y-3">
          <Card title="සීමාව">
            <Formula tex={`${fn.tex}=${fn.lim}`} />
            <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">{fn.note}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="වම් සීමාව" value={isFinite(left) ? nf(left, 4) : '—'} tone="teal" />
              <Stat label="දකුණු සීමාව" value={isFinite(right) ? nf(right, 4) : '—'} tone="ember" />
              <Stat label="වෙනස |L−R|" value={nf(spread, 4)} tone={spread < 0.1 ? 'teal' : 'rose'} />
              <Stat label="f(a)" value="අර්ථ නොදැක්වේ" tone="rose" />
            </div>
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11px] text-slate-400">
              <M tex={`\\lim_{x\\to ${fn.a}}f(x)\\ \\text{පවතින්නේ වම් හා දකුණු සීමා සමාන විටය.}`} block />
            </div>
          </Card>
          <Card title="අඛණ්ඩතාව">
            <p className="text-[11.5px] leading-relaxed text-slate-400">
              f, x = a හිදී අඛණ්ඩ වන්නේ f(a) අර්ථ දක්වා තිබීම, සීමාව පැවතීම හා දෙකම සමාන වීම යන කොන්දේසි තුනම
              සත්‍ය විටය. මෙම ශ්‍රිතයට x = a හිදී අගයක් නියම කළහොත් (එය සීමාවට සමාන කර) අඛණ්ඩ කළ හැක.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
