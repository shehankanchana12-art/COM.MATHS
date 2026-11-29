import { useEffect, useMemo, useState } from 'react';
import { Info, Play, Pause, CircleDot } from 'lucide-react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

const G = 9.8;

export default function CollisionsLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<'collision' | 'circle'>('collision');
  const [m1, setM1] = useState(3);
  const [m2, setM2] = useState(2);
  const [u1, setU1] = useState(4);
  const [u2, setU2] = useState(-1);
  const [e, setE] = useState(0.6);

  const [r, setR] = useState(1.2);
  const [mass, setMass] = useState(0.5);
  const [ub, setUb] = useState(8);
  const [theta, setTheta] = useState(60);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = (t - last) / 1000;
      last = t;
      setTheta((s) => (s + dt * 90) % 360);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const p1 = m1 * u1 + m2 * u2;
  const denom = m1 + m2;
  const v1 = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / denom;
  const v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / denom;
  const ke1 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  const ke2 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const loss = ke1 - ke2;

  const th = (theta * Math.PI) / 180;
  const vAt = Math.sqrt(Math.max(0, ub * ub - 2 * G * r * (1 - Math.cos(th))));
  const T = (mass * vAt * vAt) / r + mass * G * Math.cos(th);
  const minBottom = Math.sqrt(5 * G * r);
  const completes = ub >= minBottom;

  const tGraph = useMemo(() => {
    const pts: [number, number][] = [];
    for (let d = 0; d <= 180; d += 2) {
      const a = (d * Math.PI) / 180;
      const v2v = ub * ub - 2 * G * r * (1 - Math.cos(a));
      const TT = (mass * Math.max(0, v2v)) / r + mass * G * Math.cos(a);
      pts.push([d, TT]);
    }
    return pts;
  }, [ub, r, mass]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'collision', label: 'ගැටුම්' },
            { id: 'circle', label: 'සිරස් වෘත්තය' },
          ]}
        />
        <button onClick={onStudy} className="btn">
          <Info size={13} /> සිද්ධාන්ත
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        <Card
          title={<span>{mode === 'collision' ? 'එක්-මාන ගැටුම' : 'සිරස් වෘත්තයේ චලිතය'} <span className="font-serifSi text-[10px] italic text-teal">({mode === 'collision' ? '1-D impact' : 'vertical circle'})</span></span>}
          right={
            mode === 'circle' ? (
              <button onClick={() => setPlaying((p) => !p)} className={`btn ${playing ? 'btn-on' : ''}`}>
                {playing ? <Pause size={12} /> : <Play size={12} />} {playing ? 'නවත්වන්න' : 'චලනය'}
              </button>
            ) : (
              <span className="chip"><CircleDot size={10} /> m₁u₁ + m₂u₂ = නියතයි</span>
            )
          }
        >
          {mode === 'collision' ? (
            <PlotCanvas
              xMin={-12}
              xMax={12}
              yMin={-5}
              yMax={5}
              height={300}
              draw={({ line, arrow, point, text, sx, sy, ctx }) => {
                line([[-12, 0], [12, 0]], 'rgba(226,232,240,0.35)', 2);
                // before row (y=2)
                const drawBall = (x: number, y: number, m: number, color: string, label: string, v: number) => {
                  const rad = 14 + Math.sqrt(m) * 7;
                  ctx.save();
                  ctx.fillStyle = color;
                  ctx.beginPath();
                  ctx.arc(sx(x), sy(y), rad, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.strokeStyle = 'rgba(11,17,32,0.9)';
                  ctx.lineWidth = 2;
                  ctx.stroke();
                  ctx.restore();
                  if (Math.abs(v) > 0.05) arrow(x, y, x + Math.sign(v) * Math.min(3.2, 0.7 + Math.abs(v) * 0.35), y, color, 2.2);
                  text(x, y, label, '#0b1120', -rad * 0.55, 4);
                };
                text(-10, 3.6, 'ගැටුමට පෙර', 'rgba(226,232,240,0.7)');
                drawBall(-6, 2, m1, '#f59e0b', 'm₁', u1);
                drawBall(1, 2, m2, '#2dd4bf', 'm₂', u2);
                text(-6, 2, `${nf(u1, 2)} m/s`, '#fbbf24', -20, 42);
                text(1, 2, `${nf(u2, 2)} m/s`, '#5eead4', -20, 42);
                line([[-12, 0.5], [12, 0.5]], 'rgba(255,255,255,0.12)', 1, [3, 4]);
                text(-10, -1.8, 'ගැටුමට පසු', 'rgba(226,232,240,0.7)');
                drawBall(-6, -3, m1, '#f59e0b', 'm₁', v1);
                drawBall(1, -3, m2, '#2dd4bf', 'm₂', v2);
                text(-6, -3, `${nf(v1, 2)} m/s`, '#fbbf24', -20, 42);
                text(1, -3, `${nf(v2, 2)} m/s`, '#5eead4', -20, 42);
                point(0, 0, '#fff', 2);
                void sy;
              }}
            />
          ) : (
            <PlotCanvas
              xMin={-3}
              xMax={3}
              yMin={-2.2}
              yMax={2.2}
              height={300}
              draw={({ line, point, arrow, text, sx, sy, ctx }) => {
                const circ: [number, number][] = [];
                for (let i = 0; i <= 200; i++) {
                  const a = (i / 200) * Math.PI * 2;
                  circ.push([r * Math.cos(a), r * Math.sin(a)]);
                }
                line(circ, 'rgba(226,232,240,0.4)', 2);
                const px = r * Math.cos(th - Math.PI / 2);
                const py = r * Math.sin(th - Math.PI / 2) + 0;
                line([[0, 0], [px, py]], 'rgba(226,232,240,0.3)', 1.4, [4, 3]);
                // gravity
                arrow(px, py, px, py - 0.7, C.rose, 2);
                text(px, py - 0.7, 'mg', C.rose, 6, 0);
                // tension toward centre
                const dirx = -px / (r || 1);
                const diry = -py / (r || 1);
                arrow(px, py, px + dirx * 0.9, py + diry * 0.9, C.teal, 2.2);
                text(px + dirx * 0.9, py + diry * 0.9, `T=${nf(T, 1)}`, C.teal, 6, 0);
                point(px, py, C.ember, 6);
                ctx.save();
                ctx.strokeStyle = 'rgba(245,158,11,0.7)';
                ctx.beginPath();
                ctx.arc(sx(0), sy(0), 26, -Math.PI / 2, -Math.PI / 2 + th, true);
                ctx.stroke();
                ctx.restore();
                text(0.15, -0.45, `${nf(theta, 0)}°`, C.ember, 0, 0);
                point(0, 0, C.sky, 3);
                void sy;
              }}
            />
          )}

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {mode === 'collision' ? (
              <>
                <Slider label="m₁" value={m1} min={0.5} max={8} step={0.1} onChange={setM1} unit=" kg" />
                <Slider label="m₂" value={m2} min={0.5} max={8} step={0.1} onChange={setM2} unit=" kg" />
                <Slider label="u₁ (ආරම්භක)" en="initial" value={u1} min={-8} max={8} step={0.2} onChange={setU1} unit=" m/s" />
                <Slider label="u₂ (ආරම්භක)" en="initial" value={u2} min={-8} max={8} step={0.2} onChange={setU2} unit=" m/s" />
                <Slider label="ප්‍රතිස්ථාපන සංගුණකය e" en="coefficient of restitution" value={e} min={0} max={1} step={0.05} onChange={setE} />
              </>
            ) : (
              <>
                <Slider label="අරය r" en="radius" value={r} min={0.4} max={2} step={0.05} onChange={setR} unit=" m" />
                <Slider label="ස්කන්ධය m" en="mass" value={mass} min={0.1} max={2} step={0.05} onChange={setMass} unit=" kg" />
                <Slider label="පහළ ලක්ෂ්‍යයේ ප්‍රවේගය u" en="speed at bottom" value={ub} min={1} max={15} step={0.1} onChange={setUb} unit=" m/s" />
                <Slider label="කෝණය θ" en="angle from bottom" value={theta} min={0} max={360} step={1} onChange={setTheta} unit="°" />
              </>
            )}
          </div>
        </Card>

        <div className="space-y-3">
          {mode === 'collision' ? (
            <Card title="ගණනය">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="v₁ (පසු)" value={nf(v1, 3) + ' m/s'} tone="ember" />
                  <Stat label="v₂ (පසු)" value={nf(v2, 3) + ' m/s'} tone="teal" />
                  <Stat label="ගම්‍යතාව (පෙර = පසු)" value={nf(p1, 2)} />
                  <Stat label="චාලක ශක්ති අලාභය" value={nf(loss, 3) + ' J'} tone={loss > 1e-6 ? 'rose' : 'teal'} />
                </div>
                <Formula tex={`v_1=\\frac{m_1u_1+m_2u_2-m_2e(u_1-u_2)}{m_1+m_2}=${nf(v1, 2)}`} />
                <Formula tex={`v_2=\\frac{m_1u_1+m_2u_2+m_1e(u_1-u_2)}{m_1+m_2}=${nf(v2, 2)}`} />
                <div className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
                  <M tex={`e=\\frac{v_2-v_1}{u_1-u_2}=${nf(Math.abs(u1 - u2) > 1e-9 ? (v2 - v1) / (u1 - u2) : 0, 3)}`} block />
                  <div className="mt-1">
                    {e === 1
                      ? 'ප්‍රත්‍යාස්ථ ගැටුම — චාලක ශක්තිය සංරක්ෂිතයි.'
                      : e === 0
                        ? 'පූර්ණ අප්‍රත්‍යාස්ථ ගැටුම — දෙදෙනා එකට ගමන් කරයි.'
                        : 'අර්ධ ප්‍රත්‍යාස්ථ ගැටුම — ශක්තිය තාපයට හා හඬට මාරු වේ.'}
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <>
              <Card title="ආතතිය හා ශක්තිය">
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Stat label="වත්මන් ආතතිය T" value={nf(T, 2) + ' N'} tone="teal" />
                    <Stat label="වත්මන් ප්‍රවේගය v" value={nf(vAt, 2) + ' m/s'} tone="ember" />
                    <Stat label="අවම u (සම්පූර්ණ වෘත්තය)" value={nf(minBottom, 2) + ' m/s'} />
                    <Stat label="සම්පූර්ණ වෘත්තය" value={completes ? 'ඔව් ✓' : 'නැත'} tone={completes ? 'teal' : 'rose'} />
                  </div>
                  <Formula tex={'T=\\frac{mv^2}{r}+mg\\cos\\theta,\\quad u_{min}=\\sqrt{5gr},\\quad v_{top}=\\sqrt{gr}'} />
                  <p className="text-[11.5px] leading-relaxed text-slate-400">
                    {completes ? 'ඉහළ ලක්ෂ්‍යයේදී T ≥ 0 බැවින් අංශුව සම්පූර්ණ වෘත්තය ගසයි.' : 'ප්‍රවේගය ප්‍රමාණවත් නැත — ඉහළට ළඟා වීමට පෙර ඇද වැටේ (T < 0 අවස්ථාව).'}
                  </p>
                </div>
              </Card>
              <Card title="T(θ) ප්‍රස්තාරය">
                <PlotCanvas xMin={0} xMax={180} yMin={Math.min(-5, ...tGraph.map((p) => p[1]))} yMax={Math.max(5, ...tGraph.map((p) => p[1]))} height={150} draw={({ axes, line, text }) => {
                  axes({ labels: false });
                  line(tGraph, C.teal, 2);
                  text(90, 0, 'θ (°)', 'rgba(226,232,240,0.5)', -12, 14);
                }} />
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
