import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'ap' | 'gp' | 'infinite' | 'binomial';

const binom = (n: number, r: number) => {
  if (r < 0 || r > n) return 0;
  let v = 1;
  for (let i = 1; i <= r; i++) v = (v * (n - r + i)) / i;
  return Math.round(v);
};

export default function SeriesLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('ap');
  const [a, setA] = useState(3);
  const [d, setD] = useState(2);
  const [r, setR] = useState(0.6);
  const [n, setN] = useState(8);
  const [N, setN2] = useState(6);
  const [term, setTerm] = useState(2);

  const apSum = (k: number) => (k / 2) * (2 * a + (k - 1) * d);
  const gpSum = (k: number) => (Math.abs(r - 1) < 1e-9 ? a * k : (a * (1 - Math.pow(r, k))) / (1 - r));
  const sum = mode === 'ap' ? apSum : modSafe(gpSum);

  function modSafe(fn: (k: number) => number) {
    return (k: number) => {
      const v = fn(k);
      return isFinite(v) ? v : NaN;
    };
  }

  const partial = Array.from({ length: 14 }, (_, i) => sum(i + 1)).filter((v) => isFinite(v));
  const infSum = Math.abs(r) < 1 ? a / (1 - r) : NaN;
  const row = Array.from({ length: N + 1 }, (_, i) => binom(N, i));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'ap', label: 'සමාන්තර' },
            { id: 'gp', label: 'ගුණෝත්තර' },
            { id: 'infinite', label: 'අනන්තය' },
            { id: 'binomial', label: 'ද්විපද' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      {mode === 'binomial' ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
          <Card title="පැස්කල් ත්‍රිකෝණය හා සංගුණක">
            <div className="flex flex-wrap justify-center gap-1.5 py-2">
              {row.map((v, i) => (
                <div key={i} className="flex flex-col items-center rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5">
                  <span className="font-mono text-[10px] text-slate-500">C({N},{i})</span>
                  <span className="num text-ember">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <Slider label="n (ධන පූර්ණ අංශකය)" value={N} min={1} max={12} step={1} onChange={setN2} digits={0} />
              <Slider label="r (පද දර්ශකය)" value={term} min={0} max={N} step={1} onChange={setTerm} digits={0} />
            </div>
          </Card>
          <Card title="සාමාන්‍ය පදය">
            <Formula tex={`(a+b)^{${N}}=\\sum_{r=0}^{${N}}\\binom{${N}}{r}a^{${N}-r}b^{r}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="සංගුණකය" value={String(binom(N, term))} tone="ember" />
              <Stat label="පද දර්ශකය" value={`r=${term}`} />
            </div>
            <div className="mt-2 rounded-lg border border-teal/25 bg-teal/[0.07] px-2.5 py-2 text-[12px] text-teal">
              <M tex={`T_{${term + 1}}=\\binom{${N}}{${term}}\\,a^{${N - term}}b^{${term}}`} block />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              සංගුණකවල ඓක්‍යය {Math.pow(2, N)}; nCr = nC(n−r). පදයක සංගුණකය සොයන්නට x හි බලය පළමුව සමාන
              කරන්න.
            </p>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
          <Card title="අංශික ඓක්‍ය Sₙ">
            <PlotCanvas
              xMin={0}
              xMax={15}
              yMin={Math.min(0, ...partial)}
              yMax={Math.max(10, ...partial) * 1.1}
              height={290}
              draw={({ axes, line, point, text, xMax }) => {
                axes();
                line(
                  partial.map((v, i) => [i + 1, v]),
                  C.sky,
                  2.4,
                );
                partial.forEach((v, i) => point(i + 1, v, C.teal, 3));
                if (mode === 'infinite' && isFinite(infSum)) {
                  line(
                    [
                      [0, infSum],
                      [xMax, infSum],
                    ],
                    C.ember,
                    1.6,
                    [6, 4],
                  );
                  text(xMax - 3, infSum, `S∞ = ${nf(infSum, 3)}`, C.ember, 0, -8);
                }
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="පළමු පදය a" value={a} min={-5} max={10} step={0.5} onChange={setA} />
              {mode === 'ap' ? (
                <Slider label="පොදු අන්තරය d" value={d} min={-4} max={4} step={0.5} onChange={setD} />
              ) : (
                <Slider label="පොදු අනුපාතය r" value={r} min={-1.5} max={1.5} step={0.05} onChange={setR} />
              )}
              <Slider label="පද ගණන n" value={n} min={1} max={14} step={1} onChange={setN} digits={0} />
            </div>
          </Card>
          <Card title="විශ්ලේෂණය">
            <Formula
              tex={
                mode === 'ap'
                  ? `S_{${n}}=\\tfrac{${n}}{2}\\left[2(${nf(a, 1)})+(${n - 1})(${nf(d, 1)})\\right]=${nf(apSum(n), 3)}`
                  : `S_{${n}}=${nf(gpSum(n), 3)},\\quad S_\\infty=${isFinite(infSum) ? nf(infSum, 3) : '\\text{අපසරනය}'}`
              }
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label={`S_${n}`} value={nf(sum(n), 3)} tone="teal" />
              <Stat label="n වන පදය" value={mode === 'ap' ? nf(a + (n - 1) * d, 3) : nf(a * Math.pow(r, n - 1), 3)} tone="ember" />
              <Stat label="අභිසාරීද?" value={mode === 'ap' ? '|d|>0 නම් නැත' : Math.abs(r) < 1 ? 'ඔව්' : 'නැත'} tone={mode === 'ap' ? 'rose' : Math.abs(r) < 1 ? 'teal' : 'rose'} />
              <Stat label="පොදු අනුපාතය r" value={mode === 'ap' ? '—' : nf(r, 2)} />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              GP අභිසාරී වන්නේ |r| &lt; 1 නම් පමණි. Σ n rⁿ⁻¹ = 1/(1−r)² (|r| &lt; 1) — අවකලනයෙන් ලැබේ.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
