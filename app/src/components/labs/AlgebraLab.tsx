import { useMemo, useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { sample, nf } from '../../lib/mathUtils';

type Mode = 'quad' | 'fraction';

export default function AlgebraLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('quad');
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);

  const f = (x: number) => a * x * x + b * x + c;
  const disc = b * b - 4 * a * c;
  const vx = a === 0 ? 0 : -b / (2 * a);
  const vy = f(vx);
  const roots = useMemo(() => {
    if (Math.abs(a) < 1e-6) return b === 0 ? [] : [-c / b];
    if (disc < 0) return [];
    if (disc === 0) return [-b / (2 * a)];
    return [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)];
  }, [a, b, c, disc]);

  // partial fractions: (px+q)/((x-r)(x-s))
  const [p, setP] = useState(3);
  const [q, setQ] = useState(5);
  const [r, setR] = useState(-1);
  const [s, setS] = useState(-2);
  const A = (p * r + q) / (r - s);
  const B = (p * s + q) / (s - r);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'quad', label: 'වර්ගජ ශ්‍රිතය' },
            { id: 'fraction', label: 'භාගික භාග' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      {mode === 'quad' ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
          <Card title="y = ax² + bx + c">
            <PlotCanvas
              xMin={-6}
              xMax={6}
              yMin={-8}
              yMax={10}
              height={300}
              draw={({ axes, line, point, text }) => {
                axes();
                sample(f, -6, 6, 600).forEach((seg) => line(seg, C.sky, 2.4));
                if (a !== 0) point(vx, vy, C.ember, 5), text(vx, vy, `(${nf(vx, 2)}, ${nf(vy, 2)})`, '#fff', 8, -10);
                roots.forEach((x) => point(x, 0, C.rose, 4));
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="a" value={a} min={-2} max={2} step={0.1} onChange={setA} />
              <Slider label="b" value={b} min={-6} max={6} step={0.1} onChange={setB} />
              <Slider label="c" value={c} min={-8} max={8} step={0.5} onChange={setC} />
            </div>
          </Card>
          <div className="space-y-3">
            <Card title="විශ්ලේෂණය">
              <Formula tex={`y=${nf(a, 2)}x^2+${nf(b, 2)}x+${nf(c, 2)}`} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="වෙනස්කය (Δ)" value={nf(disc, 2)} tone={disc < 0 ? 'rose' : 'teal'} />
                <Stat label="මූල ගණන" value={disc > 0 ? '2' : disc === 0 ? '1' : '0'} />
                <Stat label="ශීර්ෂය" value={a !== 0 ? `(${nf(vx, 2)}, ${nf(vy, 2)})` : '—'} tone="ember" />
                <Stat label="අක්ෂය" value={a !== 0 ? `x=${nf(vx, 2)}` : '—'} />
              </div>
              <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
                {roots.length ? (
                  <M tex={`x=${roots.map((v) => nf(v, 3)).join(',\\ ')}`} block />
                ) : (
                  <span>තාත්වික මූල නැත (Δ &lt; 0)</span>
                )}
                <p className="mt-1 text-[11px] text-slate-500">
                  Δ &gt; 0 ⇒ විවිධ තාත්වික මූල 2; Δ = 0 ⇒ සමාන මූල; Δ &lt; 0 ⇒ තාත්වික මූල නැත.
                </p>
              </div>
            </Card>
            <Card title="A/L ඉඟි">
              <ul className="space-y-1.5 text-[11.5px] leading-relaxed text-slate-400">
                <li>• මූලවල ඓක්‍යය $-\frac ba$, ගුණිතය $\frac ca$.</li>
                <li>• $a&gt;0$ නම් අවමය; $a&lt;0$ නම් උපරිමය.</li>
                <li>• ප්‍රස්තාරය $x$-අක්ෂය ස්පර්ශ කරන්නේ Δ = 0 විටය.</li>
              </ul>
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1fr]">
          <Card title="භාගික භාග විඝටනය">
            <Formula tex={`\\frac{${nf(p, 1)}x+${nf(q, 1)}}{(x${r <= 0 ? '+' : '-'}${nf(Math.abs(r), 1)})(x${s <= 0 ? '+' : '-'}${nf(Math.abs(s), 1)})}`} />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="p (අංශක සංගුණකය)" value={p} min={-6} max={6} step={1} onChange={setP} />
              <Slider label="q (නියතය)" value={q} min={-10} max={10} step={1} onChange={setQ} />
              <Slider label="සාධක මූලය r" value={r} min={-6} max={6} step={1} onChange={setR} />
              <Slider label="සාධක මූලය s" value={s} min={-6} max={6} step={1} onChange={setS} />
            </div>
          </Card>
          <Card title="පියවරෙන් පියවර">
            <div className="space-y-2 text-[12px] leading-relaxed text-slate-300">
              <p>1. හරයේ සාධක: $(x{'+'}{nf(r, 1)})(x{'+'}{nf(s, 1)})$.</p>
              <p>2. ලියන්න: $A/(x-r)+B/(x-s)$.</p>
              <p>3. $x=s$ ආදේශයෙන් $B$, $x=r$ ආදේශයෙන් $A$.</p>
              <div className="rounded-lg border border-teal/25 bg-teal/[0.07] px-2.5 py-2 font-mono text-[11.5px] text-teal">
                <M tex={`\\frac{${nf(A, 2)}}{x${r <= 0 ? '+' : '-'}${nf(Math.abs(r), 1)}}+\\frac{${nf(B, 2)}}{x${s <= 0 ? '+' : '-'}${nf(Math.abs(s), 1)}}`} block />
              </div>
              <p className="text-[11px] text-slate-500">
                r සහ s සමාන වූ විට හරය පුනරාවර්ත වේ; එවිට $A/(x-r)+B/(x-r)^2$ යන්න යොදන්න.
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
