import { useState } from 'react';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf, roots as findRoots } from '../../lib/mathUtils';

type Mode = 'quad' | 'modulus' | 'rational';

/** Number-line renderer: shades solution intervals and marks critical values. */
function NumberLine({
  lo,
  hi,
  intervals,
  holes,
  height = 96,
}: {
  lo: number;
  hi: number;
  intervals: [number, number][];
  holes: number[];
  height?: number;
}) {
  const w = 640;
  const pad = 24;
  const sx = (x: number) => pad + ((x - lo) / (hi - lo)) * (w - pad * 2);
  const y = height / 2 + 8;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" role="img" aria-label="සංඛ්‍යා රේඛාව">
      {intervals.map(([a, b], i) => (
        <rect key={i} x={sx(a)} y={y - 9} width={Math.max(0, sx(b) - sx(a))} height={18} fill="rgba(245,158,11,0.28)" stroke="rgba(245,158,11,0.7)" />
      ))}
      <line x1={pad} y1={y} x2={w - pad} y2={y} stroke="rgba(226,232,240,0.5)" strokeWidth="1.5" />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = lo + ((hi - lo) * i) / 10;
        return (
          <g key={i}>
            <line x1={sx(x)} y1={y - 4} x2={sx(x)} y2={y + 4} stroke="rgba(226,232,240,0.45)" />
            <text x={sx(x)} y={y + 22} fill="rgba(226,232,240,0.55)" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
              {nf(x, 1)}
            </text>
          </g>
        );
      })}
      {holes.map((h, i) => (
        <circle key={i} cx={sx(h)} cy={y} r="5" fill="#0b1120" stroke="#fb7185" strokeWidth="2" />
      ))}
    </svg>
  );
}

export default function InequalityLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('quad');
  const [r1, setR1] = useState(-2);
  const [r2, setR2] = useState(3);
  const [less, setLess] = useState(true);
  const [a, setA] = useState(1);
  const [b, setB] = useState(3);
  const [num, setNum] = useState(2);

  const [lo, hi] = [-6, 6];
  const [ra, rb] = r1 < r2 ? [r1, r2] : [r2, r1];

  const quadIntervals: [number, number][] = less ? [[ra, rb]] : [[lo, ra], [rb, hi]];
  const modIntervals: [number, number][] = [[Math.max(lo, a - b), Math.min(hi, a + b)]];
  const f = (x: number) => (num * x + b) / (x - a);
  const ratRoots = findRoots((x) => num * x + b, lo, hi);
  const ratIntervals: [number, number][] = (() => {
    const pts = [...ratRoots, a].sort((x, y) => x - y);
    const out: [number, number][] = [];
    const test = (t: number) => f(t) >= 0;
    for (let i = 0; i <= pts.length; i++) {
      const s = i === 0 ? lo : pts[i - 1];
      const e = i === pts.length ? hi : pts[i];
      const mid = (s + e) / 2;
      if (!isFinite(f(mid))) continue;
      if (test(mid)) out.push([s, e]);
    }
    return out;
  })();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'quad', label: 'වර්ගජ' },
            { id: 'modulus', label: 'මාපාංක' },
            { id: 'rational', label: 'භාගික' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <Card title="සංඛ්‍යා රේඛාවේ විසඳුම් කුලකය">
        {mode === 'quad' && (
          <>
            <NumberLine lo={lo} hi={hi} intervals={quadIntervals} holes={less ? [] : [ra, rb]} />
            <div className="mt-2 rounded-lg border border-ember/25 bg-ember/[0.07] px-2.5 py-2 text-[12px] text-ember">
              <M
                tex={`(x${nf(-ra, 1).startsWith('-') ? '' : '-'}${nf(Math.abs(ra), 1)})(x${nf(-rb, 1).startsWith('-') ? '' : '-'}${nf(Math.abs(rb), 1)}) ${less ? '<' : '>'} 0\\ \\Rightarrow\\ ${
                  less ? `${nf(ra, 1)}<x<${nf(rb, 1)}` : `x<${nf(ra, 1)}\\ \\text{හෝ}\\ x>${nf(rb, 1)}`
                }`}
                block
              />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="මූලය 1" value={r1} min={-5} max={5} step={0.5} onChange={setR1} />
              <Slider label="මූලය 2" value={r2} min={-5} max={5} step={0.5} onChange={setR2} />
              <div className="flex items-end">
                <button onClick={() => setLess((v) => !v)} className="btn w-full">
                  {less ? 'ලකුණ: < 0 (අතර)' : 'ලකුණ: > 0 (පිටත)'}
                </button>
              </div>
            </div>
          </>
        )}

        {mode === 'modulus' && (
          <>
            <NumberLine lo={lo} hi={hi} intervals={modIntervals} holes={[]} />
            <div className="mt-2 rounded-lg border border-teal/25 bg-teal/[0.07] px-2.5 py-2 text-[12px] text-teal">
              <M tex={`|x-${nf(a, 1)}|\\le ${nf(b, 1)}\\ \\Rightarrow\\ ${nf(a - b, 2)}\\le x\\le ${nf(a + b, 2)}`} block />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="මධ්‍යය a" value={a} min={-4} max={4} step={0.5} onChange={setA} />
              <Slider label="අරය b" value={b} min={0.5} max={5} step={0.5} onChange={setB} />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              මාපාංකය දුරකි: $|x-a|$ යනු $x$ හා $a$ අතර දුරයි. එබැවින් විසඳුම $a$ මධ්‍යයේ අරය $b$ වූ විරාමයයි.
            </p>
          </>
        )}

        {mode === 'rational' && (
          <>
            <NumberLine lo={lo} hi={hi} intervals={ratIntervals} holes={[a]} />
            <div className="mt-2 rounded-lg border border-rose-400/25 bg-rose-500/[0.07] px-2.5 py-2 text-[12px] text-rose-200">
              <M tex={`\\frac{${nf(num, 1)}x+${nf(b, 1)}}{x-${nf(a, 1)}}\\ge 0,\\quad x\\ne ${nf(a, 1)}`} block />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="අංශකයේ x සංගුණකය" value={num} min={-4} max={4} step={1} onChange={setNum} />
              <Slider label="අංශක නියතය" value={b} min={-8} max={8} step={1} onChange={setB} />
              <Slider label="හරයේ මූලය a" value={a} min={-4} max={4} step={0.5} onChange={setA} />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              හරයේ මූලය (රතු විවෘත වෘත්තය) සැමවිටම විසඳුමෙන් බැහැරයි.
            </p>
          </>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card title="මතක තබාගන්න">
          <Formula tex="|x-a|<b\iff a-b<x<a+b" />
          <ul className="mt-2 space-y-1 text-[11.5px] leading-relaxed text-slate-400">
            <li>• සෘණ සංඛ්‍යාවකින් ගුණ කළ විට අසමානතා ලකුණ පෙරළේ.</li>
            <li>• භාගික අසමානතාවක දෙපස හරයෙන් ගුණ නොකරන්න.</li>
            <li>• හරයේ මූලය විසඳුම් කුලකයෙන් බැහැර කරන්න.</li>
          </ul>
        </Card>
        <Card title="A/L ප්‍රශ්න රටාව">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="වර්ගජ මූල" value={less ? '2' : '2'} />
            <Stat label="විරාම ගණන" value={String(quadIntervals.length)} tone="ember" />
            <Stat label="හරයේ මූල" value={mode === 'rational' ? nf(a, 1) : '—'} tone="rose" />
            <Stat label="මාපාංක පරාසය" value={mode === 'modulus' ? `${nf(b, 1)}` : '—'} tone="teal" />
          </div>
        </Card>
      </div>
    </div>
  );
}
