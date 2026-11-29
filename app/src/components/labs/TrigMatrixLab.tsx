import { useMemo, useState } from 'react';
import { Info, RotateCw, RefreshCw } from 'lucide-react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'circle' | 'matrix' | 'series';

export default function TrigMatrixLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('circle');
  const [deg, setDeg] = useState(35);
  const [a, setA] = useState(1.2);
  const [b, setB] = useState(-0.6);
  const [c, setC] = useState(0.5);
  const [dd, setDd] = useState(1.1);
  const [series, setSeries] = useState<'geo' | 'p' | 'harm'>('geo');
  const [r, setR] = useState(0.6);
  const [p, setP] = useState(1.5);

  const th = (deg * Math.PI) / 180;
  const sin = Math.sin(th);
  const cos = Math.cos(th);
  const tan = Math.abs(cos) < 1e-6 ? NaN : sin / cos;
  const det = a * dd - b * c;

  const seriesData = useMemo(() => {
    const N = 30;
    const terms: number[] = [];
    const sums: number[] = [];
    let s = 0;
    for (let k = 1; k <= N; k++) {
      const t = series === 'geo' ? Math.pow(r, k - 1) : series === 'p' ? 1 / Math.pow(k, p) : 1 / k;
      terms.push(t);
      s += t;
      sums.push(s);
    }
    const limit = series === 'geo' ? (Math.abs(r) < 1 ? 1 / (1 - r) : Infinity) : series === 'p' ? (p > 1 ? Math.PI * Math.PI / 6 : Infinity) : Infinity;
    return { terms, sums, limit, s };
  }, [series, r, p]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'circle', label: 'ඒකක වෘත්තය' },
            { id: 'matrix', label: 'න්‍යාස පරිවර්තන' },
            { id: 'series', label: 'ශ්‍රේණි අභිසාරීතාව' },
          ]}
        />
        <button onClick={onStudy} className="btn">
          <Info size={13} /> සිද්ධාන්ත
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        {mode === 'circle' && (
          <Card title={<span>ඒකක වෘත්තය <span className="font-serifSi text-[10px] italic text-teal">(Unit circle)</span></span>}>
            <PlotCanvas
              xMin={-1.7}
              xMax={1.7}
              yMin={-1.4}
              yMax={1.4}
              height={340}
              draw={({ axes, line, point, text, ctx, sx, sy }) => {
                axes({ grid: false });
                const circ: [number, number][] = [];
                for (let i = 0; i <= 240; i++) {
                  const t = (i / 240) * Math.PI * 2;
                  circ.push([Math.cos(t), Math.sin(t)]);
                }
                line(circ, 'rgba(226,232,240,0.55)', 1.8);
                // angle arc
                ctx.save();
                ctx.strokeStyle = C.ember;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(sx(0), sy(0), 42, 0, -th, true);
                ctx.stroke();
                ctx.restore();
                // projection lines
                line([[cos, sin], [cos, 0]], C.teal, 2.2);
                line([[cos, sin], [0, sin]], C.rose, 2.2);
                line([[0, 0], [cos, sin]], C.ember, 2.4);
                point(cos, sin, C.ember, 5.5);
                text(cos, sin, `(${nf(cos, 2)}, ${nf(sin, 2)})`, '#fff', 8, -10);
                text(cos / 2, 0, 'cos θ', C.teal, -10, 14);
                text(0, sin / 2, 'sin θ', C.rose, 8, 0);
                text(0.28, 0.18, `${deg}°`, C.ember, 0, 0);
              }}
            />
            <div className="mt-3">
              <Slider label="කෝණය θ" en="angle" value={deg} min={0} max={360} step={1} onChange={setDeg} unit="°" />
            </div>
          </Card>
        )}

        {mode === 'matrix' && (
          <Card
            title={<span>රේඛීය පරිවර්තනය <span className="font-serifSi text-[10px] italic text-teal">(Linear transformation)</span></span>}
            right={
              <div className="flex gap-1">
                <button
                  className="btn px-2"
                  onClick={() => {
                    const t = (30 * Math.PI) / 180;
                    setA(Math.cos(t));
                    setB(-Math.sin(t));
                    setC(Math.sin(t));
                    setDd(Math.cos(t));
                  }}
                  title="rotate 30°"
                >
                  <RotateCw size={12} />
                </button>
                <button className="btn px-2" onClick={() => { setA(1); setB(0); setC(0); setDd(1); }}>
                  <RefreshCw size={12} />
                </button>
              </div>
            }
          >
            <PlotCanvas
              xMin={-4}
              xMax={4}
              yMin={-3}
              yMax={3}
              height={340}
              draw={({ axes, line, text }) => {
                axes({ grid: true, labels: false });
                const T = (x: number, y: number): [number, number] => [a * x + b * y, c * x + dd * y];
                for (let i = -3; i <= 3; i++) {
                  const l1: [number, number][] = [T(i, -3), T(i, 3)];
                  const l2: [number, number][] = [T(-3, i), T(3, i)];
                  line([[-3, i], [3, i]], 'rgba(148,163,184,0.14)', 1);
                  line([[i, -3], [i, 3]], 'rgba(148,163,184,0.14)', 1);
                  line(l1, 'rgba(45,212,191,0.45)', 1);
                  line(l2, 'rgba(45,212,191,0.45)', 1);
                }
                const unitX = T(1, 0);
                const unitY = T(0, 1);
                line([[0, 0], unitX], C.ember, 3);
                line([[0, 0], unitY], C.rose, 3);
                text(unitX[0], unitX[1], 'Ae₁', C.ember, 6, -6);
                text(unitY[0], unitY[1], 'Ae₂', C.rose, 6, -6);
              }}
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Slider label="a₁₁" value={a} min={-2} max={2} step={0.05} onChange={setA} />
              <Slider label="a₁₂" value={b} min={-2} max={2} step={0.05} onChange={setB} />
              <Slider label="a₂₁" value={c} min={-2} max={2} step={0.05} onChange={setC} />
              <Slider label="a₂₂" value={dd} min={-2} max={2} step={0.05} onChange={setDd} />
            </div>
          </Card>
        )}

        {mode === 'series' && (
          <Card title={<span>පද හා ආකලිත ඓක්‍යය <span className="font-serifSi text-[10px] italic text-teal">(Terms & partial sums)</span></span>}>
            <PlotCanvas
              xMin={0}
              xMax={31}
              yMin={-0.2}
              yMax={Math.max(2.2, Math.min(6, seriesData.limit === Infinity ? seriesData.sums[29] + 0.4 : seriesData.limit + 0.8))}
              height={320}
              draw={({ axes, line, point, text, ctx, sx, sy }) => {
                axes({ grid: true, labels: false });
                const { terms, sums, limit } = seriesData;
                const w = Math.max(2, (sx(2) - sx(1)) * 0.55);
                terms.forEach((t, i) => {
                  ctx.save();
                  ctx.fillStyle = 'rgba(56,189,248,0.35)';
                  ctx.fillRect(sx(i + 1) - w / 2, sy(t), w, sy(0) - sy(t));
                  ctx.restore();
                });
                line(sums.map((s, i) => [i + 1, s] as [number, number]), C.ember, 2.2);
                sums.forEach((s, i) => point(i + 1, s, C.ember, 1.8));
                if (isFinite(limit)) {
                  line([[0, limit], [31, limit]], C.teal, 1.4, [6, 4]);
                  text(28, limit, `limit ${nf(limit, 3)}`, C.teal, -20, -6);
                } else {
                  text(20, Math.max(...sums) * 0.9, 'අපසරනය (diverges)', C.rose, 0, 0);
                }
              }}
            />
            <div className="mt-3 space-y-2">
              <Segmented
                value={series}
                onChange={setSeries}
                options={[
                  { id: 'geo', label: 'ගුණෝත්තර 1+r+r²+…' },
                  { id: 'p', label: 'p-ශ්‍රේණිය Σ1/nᵖ' },
                  { id: 'harm', label: 'හරාත්මක Σ1/n' },
                ]}
              />
              {series === 'geo' && <Slider label="පොදු අනුපාතය r" en="common ratio" value={r} min={-1.4} max={1.4} step={0.02} onChange={setR} />}
              {series === 'p' && <Slider label="p" value={p} min={0.2} max={3} step={0.05} onChange={setP} />}
            </div>
          </Card>
        )}

        <div className="space-y-3">
          {mode === 'circle' && (
            <Card title="ත්‍රිකෝණමිතික අගයන්">
              <div className="space-y-2">
                <Formula tex={'\\sin\\theta=\\frac{y}{r},\\ \\cos\\theta=\\frac{x}{r},\\ \\tan\\theta=\\frac{y}{x}'} />
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="sin θ" value={nf(sin, 4)} tone="rose" />
                  <Stat label="cos θ" value={nf(cos, 4)} tone="teal" />
                  <Stat label="tan θ" value={isFinite(tan) ? nf(tan, 4) : 'අර්ථ නොදැක්වේ'} tone="ember" />
                  <Stat label="sin²+cos²" value={nf(sin * sin + cos * cos, 6)} />
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
                  <M tex={`\\sin2\\theta=2\\sin\\theta\\cos\\theta=${nf(2 * sin * cos, 4)}`} block />
                  <M tex={`\\cos2\\theta=1-2\\sin^2\\theta=${nf(1 - 2 * sin * sin, 4)}`} block />
                  <M tex={`3\\sin\\theta+4\\cos\\theta=5\\sin(\\theta+53.13^{\\circ})`} block />
                </div>
              </div>
            </Card>
          )}

          {mode === 'matrix' && (
            <Card title="න්‍යාසය">
              <div className="space-y-2">
                <Formula tex={`A=\\begin{pmatrix}${nf(a, 2)}&${nf(b, 2)}\\\\${nf(c, 2)}&${nf(dd, 2)}\\end{pmatrix}`} />
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="det A" value={nf(det, 3)} tone={Math.abs(det) < 1e-6 ? 'rose' : 'ember'} />
                  <Stat label="trace" value={nf(a + dd, 3)} tone="teal" />
                  <Stat label="වර්ගඵල පරිමාණය |det A|" value={nf(Math.abs(det), 3)} />
                  <Stat label="ප්‍රතිලෝමය" value={Math.abs(det) < 1e-6 ? 'නොපවතී' : 'පවතී'} />
                </div>
                {Math.abs(det) < 1e-6 ? (
                  <p className="text-[11.5px] leading-relaxed text-rose-300">
                    det A = 0 ⇒ පරිවර්තනය තලය රේඛාවකට හෝ ලක්ෂ්‍යයකට හකුළුවයි; ප්‍රතිලෝම න්‍යාසයක් නොපවතී.
                  </p>
                ) : (
                  <Formula tex={`A^{-1}=\\frac{1}{${nf(det, 3)}}\\begin{pmatrix}${nf(dd, 2)}&${nf(-b, 2)}\\\\${nf(-c, 2)}&${nf(a, 2)}\\end{pmatrix}`} />
                )}
              </div>
            </Card>
          )}

          {mode === 'series' && (
            <Card title="අභිසාරීතා විශ්ලේෂණය">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="පද 30ක ඓක්‍යය S₃₀" value={nf(seriesData.s, 4)} tone="ember" />
                  <Stat label="සීමාව" value={isFinite(seriesData.limit) ? nf(seriesData.limit, 4) : '∞'} tone="teal" />
                </div>
                <Formula
                  tex={
                    series === 'geo'
                      ? 'S_\\infty=\\frac{a}{1-r}\\quad (|r|<1)'
                      : series === 'p'
                        ? '\\sum_{n=1}^{\\infty}\\frac{1}{n^p}\\ \\text{අභිසාරී} \\iff p>1'
                        : '\\sum_{n=1}^{\\infty}\\frac{1}{n}\\ \\text{අපසරනය වේ}'
                  }
                />
                <p className="text-[11.5px] leading-relaxed text-slate-400">
                  {series === 'geo' && (Math.abs(r) < 1 ? '|r| < 1 බැවින් ශ්‍රේණිය අභිසාරී වේ.' : '|r| ≥ 1 බැවින් ශ්‍රේණිය අපසරනය වේ.')}
                  {series === 'p' && (p > 1 ? 'p > 1 බැවින් අභිසාරී වේ.' : 'p ≤ 1 බැවින් අපසරනය වේ.')}
                  {series === 'harm' && 'හරාත්මක ශ්‍රේණිය (p = 1) අපසරනය වේ — සංයුක්ත ගණිතයේ නිතර අසන කරුණකි.'}
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
