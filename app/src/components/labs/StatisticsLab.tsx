import { useMemo, useState } from 'react';
import { Card, Slider, Stat, TipList } from '../ui';
import { nf } from '../../lib/mathUtils';
import { M } from '../../lib/math';

type Row = { from: number; to: number; f: number };

const BASE: Row[] = [
  { from: 0, to: 10, f: 4 },
  { from: 10, to: 20, f: 6 },
  { from: 20, to: 30, f: 10 },
  { from: 30, to: 40, f: 5 },
  { from: 40, to: 50, f: 3 },
];

export default function StatisticsLab({ onStudy }: { onStudy: () => void }) {
  const [rows, setRows] = useState<Row[]>(BASE);
  const [width, setWidth] = useState(10);
  const [showCum, setShowCum] = useState(false);

  const stats = useMemo(() => {
    const N = rows.reduce((s, r) => s + r.f, 0);
    const mids = rows.map((r) => (r.from + r.to) / 2);
    const sumFx = rows.reduce((s, r, i) => s + r.f * mids[i], 0);
    const mean = sumFx / (N || 1);
    const sumFx2 = rows.reduce((s, r, i) => s + r.f * mids[i] * mids[i], 0);
    const variance = sumFx2 / (N || 1) - mean * mean;
    const sd = Math.sqrt(Math.max(0, variance));

    const cum: number[] = [];
    rows.reduce((acc, r) => {
      const v = acc + r.f;
      cum.push(v);
      return v;
    }, 0);

    const quantile = (q: number) => {
      const target = q * N;
      const i = cum.findIndex((c) => c >= target);
      if (i < 0) return rows[rows.length - 1].to;
      const F = i === 0 ? 0 : cum[i - 1];
      const r = rows[i];
      return r.from + ((target - F) / (r.f || 1)) * (r.to - r.from);
    };

    const modalIdx = rows.reduce((best, r, i) => (r.f > rows[best].f ? i : best), 0);
    const mr = rows[modalIdx];
    const f1 = rows[modalIdx - 1]?.f ?? 0;
    const f2 = rows[modalIdx + 1]?.f ?? 0;
    const mode = mr.from + ((mr.f - f1) / Math.max(1, 2 * mr.f - f1 - f2)) * (mr.to - mr.from);

    return { N, mean, sd, variance, q1: quantile(0.25), median: quantile(0.5), q3: quantile(0.75), mode, cum, maxF: Math.max(...rows.map((r) => r.f)) };
  }, [rows]);

  const setF = (i: number, f: number) =>
    setRows((rs) => rs.map((r, k) => (k === i ? { ...r, f: Math.max(0, Math.round(f)) } : r)));

  const scale = (v: number) => 20 + ((v - rows[0].from) / (rows[rows.length - 1].to - rows[0].from)) * 280;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="chip">NIE 5.1–5.5 · සමූහගත දත්ත</span>
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.15fr_1fr]">
        <Card title="සංඛ්‍යාත වගුව (සංඛ්‍යාත වෙනස් කරන්න)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[340px] border-collapse text-[11.5px]">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="border-b border-white/10 py-1.5 font-medium">පන්තිය</th>
                  <th className="border-b border-white/10 py-1.5 font-medium">මධ්‍ය අගය</th>
                  <th className="border-b border-white/10 py-1.5 font-medium">f</th>
                  <th className="border-b border-white/10 py-1.5 font-medium">සමුච්චිත</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="border-b border-white/5 py-1 font-mono text-slate-300">
                      {r.from}–{r.to}
                    </td>
                    <td className="border-b border-white/5 py-1 font-mono text-slate-400">{(r.from + r.to) / 2}</td>
                    <td className="border-b border-white/5 py-1">
                      <input
                        type="number"
                        min={0}
                        value={r.f}
                        onChange={(e) => setF(i, Number(e.target.value))}
                        className="w-16 rounded-md border border-white/10 bg-black/30 px-2 py-1 font-mono text-[11.5px] text-slate-100"
                      />
                    </td>
                    <td className="border-b border-white/5 py-1 font-mono text-teal">{stats.cum[i]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={() => setRows(BASE)} className="btn">නැවත සකසන්න</button>
            <button onClick={() => setShowCum((v) => !v)} className="btn">
              {showCum ? 'සංඛ්‍යාතය පෙන්වන්න' : 'සමුච්චිතය පෙන්වන්න'}
            </button>
            <div className="min-w-[160px] flex-1">
              <Slider label="පන්ති පළල (ආකෘතිය)" value={width} min={5} max={20} step={5} onChange={setWidth} digits={0} />
            </div>
          </div>
        </Card>

        <Card title="මිනුම්">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="මධ්‍යන්‍ය" value={nf(stats.mean, 2)} tone="ember" />
            <Stat label="මධ්‍යස්ථය" value={nf(stats.median, 2)} tone="teal" />
            <Stat label="මාදිලිය" value={nf(stats.mode, 2)} />
            <Stat label="N" value={String(stats.N)} />
            <Stat label="Q₁" value={nf(stats.q1, 2)} />
            <Stat label="Q₃" value={nf(stats.q3, 2)} />
            <Stat label="විචලනය" value={nf(stats.variance, 2)} tone="rose" />
            <Stat label="ප්‍රමිති අපගමනය" value={nf(stats.sd, 2)} tone="rose" />
          </div>
          <div className="mt-2 rounded-lg border border-amber-400/25 bg-amber-500/[0.07] px-2.5 py-2 text-[11.5px] text-amber-200">
            <M tex={`\\bar x=\\frac{\\sum fx}{N}=${nf(stats.mean, 2)},\\quad \\sigma=${nf(stats.sd, 2)},\\quad IQR=${nf(stats.q3 - stats.q1, 2)}`} block />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            පන්ති පළල ආකෘතිකව පමණක් වෙනස් වේ; සැබෑ දත්තවල පන්ති සීමා නිශ්චිතයි.
          </p>
        </Card>
      </div>

      <Card title="හිස්ටෝග්‍රෑම් හා පෙට්ටි සටහන">
        <svg viewBox="0 0 320 240" className="w-full" role="img" aria-label="හිස්ටෝග්‍රෑම් සහ පෙට්ටි සටහන">
          {!showCum ? (
            rows.map((r, i) => {
              const x = 20 + (i * 280) / rows.length;
              const bw = 280 / rows.length - 6;
              const h = (r.f / Math.max(1, stats.maxF)) * 120;
              return (
                <g key={i}>
                  <rect x={x} y={160 - h} width={bw} height={h} fill="rgba(45,212,191,0.28)" stroke="#2dd4bf" />
                  <text x={x + bw / 2} y={155 - h} textAnchor="middle" fill="#99f6e4" fontSize="9" fontFamily="JetBrains Mono">
                    {r.f}
                  </text>
                  <text x={x + bw / 2} y={174} textAnchor="middle" fill="rgba(226,232,240,0.5)" fontSize="8" fontFamily="JetBrains Mono">
                    {r.from}
                  </text>
                </g>
              );
            })
          ) : (
            rows.map((_, i) => {
              const x = 20 + (i * 280) / rows.length;
              const bw = 280 / rows.length - 6;
              const h = (stats.cum[i] / Math.max(1, stats.N)) * 130;
              return (
                <g key={i}>
                  <rect x={x} y={160 - h} width={bw} height={h} fill="rgba(245,158,11,0.25)" stroke="#f59e0b" />
                  <text x={x + bw / 2} y={155 - h} textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="JetBrains Mono">
                    {stats.cum[i]}
                  </text>
                </g>
              );
            })
          )}
          <line x1="20" y1="160" x2="300" y2="160" stroke="rgba(226,232,240,0.4)" />

          {/* box plot */}
          <g>
            <line x1={scale(rows[0].from)} y1="205" x2={scale(rows[rows.length - 1].to)} y2="205" stroke="rgba(226,232,240,0.25)" />
            <rect x={scale(stats.q1)} y="193" width={Math.max(2, scale(stats.q3) - scale(stats.q1))} height="24" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" />
            <line x1={scale(stats.median)} y1="193" x2={scale(stats.median)} y2="217" stroke="#f59e0b" strokeWidth="2" />
            <line x1={scale(stats.q1)} y1="185" x2={scale(stats.q1)} y2="225" stroke="#38bdf8" strokeDasharray="3 2" />
            <line x1={scale(stats.q3)} y1="185" x2={scale(stats.q3)} y2="225" stroke="#38bdf8" strokeDasharray="3 2" />
            <text x="20" y="234" fill="rgba(226,232,240,0.5)" fontSize="8" fontFamily="JetBrains Mono">
              Q1 {nf(stats.q1, 1)} · Med {nf(stats.median, 1)} · Q3 {nf(stats.q3, 1)}
            </text>
          </g>
        </svg>
      </Card>

      <Card title="A/L ඉඟි">
        <TipList
          items={[
            'සමූහගත මධ්‍යස්ථය $L+\\frac{N/2-F}{f_m}c$ — $F$ යනු මධ්‍ය පන්තියට පෙර සමුච්චිත සංඛ්‍යාතය.',
            'විචලනය $\\frac{\\sum fx^2}{N}-\\bar x^2$ — මුලින්ම $\\bar x$ සොයාගන්න.',
            'සම්මිශ්‍ර විචලනයේදී $d_i=\\bar x_i-\\bar x$ අමතක නොකරන්න.',
            'z = (x − x̄)/σ — එකම ඒකක නොවන දත්ත සංසන්දනයට.',
          ]}
        />
      </Card>
    </div>
  );
}
