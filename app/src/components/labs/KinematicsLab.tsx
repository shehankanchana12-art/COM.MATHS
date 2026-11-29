import { useMemo, useState } from 'react';
import { Info, Play, Ship } from 'lucide-react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat, TipList } from '../ui';
import { M, MathText } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'vt' | 'projectile' | 'relative';
const G = 9.8;

export default function KinematicsLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('projectile');

  // v-t
  const [u, setU] = useState(4);
  const [acc, setAcc] = useState(2);
  const [t1, setT1] = useState(4);
  const [t2, setT2] = useState(3);

  // projectile
  const [pu, setPu] = useState(25);
  const [pa, setPa] = useState(40);
  const [beta, setBeta] = useState(0);

  // relative velocity
  const [vb, setVb] = useState(6);
  const [vr, setVr] = useState(3);
  const [phi, setPhi] = useState(90);
  const [riverW, setRiverW] = useState(120);

  const v1 = u + acc * t1;
  const vMax = Math.max(u, v1, 1);
  const disp = u * t1 + 0.5 * acc * t1 * t1 + v1 * t2;

  const proj = useMemo(() => {
    const a = (pa * Math.PI) / 180;
    const b = (beta * Math.PI) / 180;
    const ux = pu * Math.cos(a);
    const uy = pu * Math.sin(a);
    const pts: [number, number][] = [];
    let T = (2 * uy) / G;
    let R = ux * T;
    let H = (uy * uy) / (2 * G);
    if (beta > 0) {
      // flight until y = x tanβ
      const tanB = Math.tan(b);
      // solve uy t - g t²/2 = ux t tanβ
      T = (2 * (uy - ux * tanB)) / G;
      if (T > 0) {
        R = ux * T * Math.cos(b);
        let maxPerp = 0;
        for (let i = 0; i <= 120; i++) {
          const t = (T * i) / 120;
          const x = ux * t;
          const y = uy * t - 0.5 * G * t * t;
          const perp = y * Math.cos(b) - x * Math.sin(b);
          maxPerp = Math.max(maxPerp, perp);
        }
        H = maxPerp;
      } else {
        T = 0;
        R = 0;
        H = 0;
      }
    }
    if (T <= 0) {
      T = (2 * uy) / G;
      R = ux * T;
      H = (uy * uy) / (2 * G);
    }
    for (let i = 0; i <= 160; i++) {
      const t = (T * i) / 160;
      pts.push([ux * t, uy * t - 0.5 * G * t * t]);
    }
    return { pts, T, R, H, ux, uy };
  }, [pu, pa, beta]);

  const th = (phi * Math.PI) / 180;
  const tCross = riverW / (vb * Math.sin(th));
  const drift = (vr - vb * Math.cos(th)) * tCross;
  const straight = Math.abs(vr - vb * Math.cos(th)) < 0.05;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'vt', label: 'v–t ප්‍රස්තාරය' },
            { id: 'projectile', label: 'ක්ෂිප්‍ය චලිතය' },
            { id: 'relative', label: 'සාපේක්ෂ ප්‍රවේගය' },
          ]}
        />
        <button onClick={onStudy} className="btn">
          <Info size={13} /> සිද්ධාන්ත
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        <Card
          title={
            <span>
              {mode === 'vt' ? 'ප්‍රවේග–කාල ප්‍රස්තාරය' : mode === 'projectile' ? 'ක්ෂිප්‍ය පථය' : 'දෛශික ත්‍රිකෝණය'}
              <span className="ml-1 font-serifSi text-[10px] italic text-teal">
                ({mode === 'vt' ? 'v–t graph' : mode === 'projectile' ? 'trajectory' : 'vector triangle'})
              </span>
            </span>
          }
          right={
            <span className="chip">
              {mode === 'relative' ? <Ship size={10} /> : <Play size={10} />} අන්තර්ක්‍රියාකාරී
            </span>
          }
        >
          {mode === 'vt' && (
            <>
              <PlotCanvas
                xMin={-0.5}
                xMax={t1 + t2 + 0.8}
                yMin={-1}
                yMax={vMax + 2}
                height={330}
                draw={({ axes, line, ctx, text, sx, sy }) => {
                  axes();
                  ctx.save();
                  ctx.fillStyle = 'rgba(45,212,191,0.14)';
                  ctx.beginPath();
                  ctx.moveTo(sx(0), sy(0));
                  ctx.lineTo(sx(0), sy(u));
                  ctx.lineTo(sx(t1), sy(v1));
                  ctx.lineTo(sx(t1 + t2), sy(v1));
                  ctx.lineTo(sx(t1 + t2), sy(0));
                  ctx.closePath();
                  ctx.fill();
                  ctx.restore();
                  line([[0, u], [t1, v1], [t1 + t2, v1]], C.ember, 2.6);
                  line([[0, u], [t1, u]], 'rgba(56,189,248,0.55)', 1.2, [4, 3]);
                  line([[0, u], [0, 0]], 'rgba(239,68,68,0.6)', 1, [3, 3]);
                  text(t1 + t2, v1, `v = ${nf(v1, 1)}`, C.ember, -10, -8);
                  text(0, u, `u = ${nf(u, 1)}`, C.sky, 6, -6);
                  text(t1 / 2, 0, `t₁ = ${t1}s`, '#e2e8f0', -18, -6);
                  text(t1 + t2 / 2, 0, `තව ${t2}s`, '#e2e8f0', -20, -6);
                  text((t1 + t2) / 2, v1 / 2, `s = ${nf(disp, 2)} m`, C.teal, -30, 0);
                }}
              />
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Slider label="ආරම්භක ප්‍රවේගය u" en="initial velocity" value={u} min={0} max={20} step={0.5} onChange={setU} unit=" m/s" />
                <Slider label="ත්වරණය a" en="acceleration" value={acc} min={-4} max={6} step={0.2} onChange={setAcc} unit=" m/s²" />
                <Slider label="ත්වරණ කාලය t₁" en="accel. duration" value={t1} min={0.5} max={10} step={0.5} onChange={setT1} unit=" s" />
                <Slider label="නියත ප්‍රවේග කාලය t₂" en="constant phase" value={t2} min={0} max={8} step={0.5} onChange={setT2} unit=" s" />
              </div>
            </>
          )}

          {mode === 'projectile' && (
            <>
              <PlotCanvas
                xMin={-2}
                xMax={Math.max(proj.R + 8, 20)}
                yMin={-2}
                yMax={Math.max(proj.H + 6, 12)}
                height={330}
                draw={({ axes, line, point, arrow, text, sx, sy, ctx, xMin, xMax }) => {
                  axes();
                  // incline / ground
                  const tanB = Math.tan((beta * Math.PI) / 180);
                  line([[xMin, xMin * tanB], [xMax, xMax * tanB]], 'rgba(226,232,240,0.5)', 2);
                  if (beta > 0) {
                    ctx.save();
                    ctx.fillStyle = 'rgba(148,163,184,0.12)';
                    ctx.beginPath();
                    ctx.moveTo(sx(xMin), sy(xMin * tanB));
                    ctx.lineTo(sx(xMax), sy(xMax * tanB));
                    ctx.lineTo(sx(xMax), sy(xMin * tanB));
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                    text(xMax * 0.2, xMax * 0.2 * tanB + 0.6, `ආනතිය ${beta}°`, 'rgba(226,232,240,0.6)');
                  }
                  line(proj.pts, C.ember, 2.4);
                  point(proj.R * Math.cos((beta * Math.PI) / 180), proj.R * Math.sin((beta * Math.PI) / 180), C.teal, 5);
                  // velocity components at launch
                  arrow(0, 0, 3, 0, C.sky, 1.6);
                  arrow(0, 0, 0, (3 * proj.uy) / Math.max(proj.ux, 1), C.rose, 1.6);
                  arrow(0, 0, 2.4, (2.4 * proj.uy) / Math.max(proj.ux, 1), 'rgba(226,232,240,0.6)', 1.2);
                  text(3, 0, `u cos α = ${nf(proj.ux, 1)}`, C.sky, 4, 12);
                  text(0, (3 * proj.uy) / Math.max(proj.ux, 1), `u sin α = ${nf(proj.uy, 1)}`, C.rose, 4, -4);
                  text(proj.pts[Math.floor(proj.pts.length / 2)][0], proj.pts[Math.floor(proj.pts.length / 2)][1] + 0.8, `H = ${nf(proj.H, 2)} m`, C.teal, 0, 0);
                  void sy;
                }}
              />
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Slider label="ව්‍යාපන ප්‍රවේගය u" en="speed of projection" value={pu} min={5} max={45} step={1} onChange={setPu} unit=" m/s" />
                <Slider label="ව්‍යාපන කෝණය α" en="angle of projection" value={pa} min={5} max={85} step={1} onChange={setPa} unit="°" />
                <Slider label="තලයේ ආනතිය β" en="plane inclination" value={beta} min={0} max={40} step={1} onChange={setBeta} unit="°" />
              </div>
            </>
          )}

          {mode === 'relative' && (
            <>
              <PlotCanvas
                xMin={-8}
                xMax={Math.max(24, riverW / 12)}
                yMin={-6}
                yMax={14}
                height={330}
                draw={({ axes, line, arrow, point, text }) => {
                  axes({ grid: false });
                  // banks
                  line([[-8, 0], [24, 0]], 'rgba(56,189,248,0.55)', 3);
                  line([[-8, 12], [24, 12]], 'rgba(56,189,248,0.55)', 3);
                  text(18, 0.5, 'ඉවුර A', 'rgba(56,189,248,0.7)');
                  text(18, 12.6, 'ඉවුර B', 'rgba(56,189,248,0.7)');
                  // current
                  for (let i = 0; i < 4; i++) arrow(-6 + i * 7, 6, -3.4 + i * 7, 6, 'rgba(45,212,191,0.4)', 1.4);
                  // boat start
                  const bx = 0;
                  const by = 0;
                  const scale = 0.55;
                  const vx = vb * Math.cos(th);
                  const vy = vb * Math.sin(th);
                  arrow(bx, by, bx + vx * scale, by + vy * scale, C.ember, 2.2);
                  arrow(bx, by, bx + vr * scale, by, C.teal, 2.2);
                  arrow(bx, by, bx + (vx + vr) * scale, by + vy * scale, C.sky, 2);
                  // path
                  if (tCross > 0) {
                    line([[bx, by], [bx + (vx + vr) * scale * (12 / (vy * scale)), by + 12]], 'rgba(251,113,133,0.7)', 1.6, [5, 4]);
                  }
                  point(bx, by, C.ember, 5);
                  text(bx + vx * scale, by + vy * scale, `v_b = ${nf(vb, 1)}`, C.ember, 6, -6);
                  text(bx + vr * scale, by, `v_r = ${nf(vr, 1)}`, C.teal, 6, 12);
                  if (drift !== 0 && tCross > 0) {
                    const landX = bx + (vr - vb * Math.cos(th)) * (12 / (vb * Math.sin(th))) * 0.55;
                    point(landX, 12, C.rose, 5);
                    text(landX, 12, `පාවීම ${nf(drift, 1)} m`, C.rose, 6, -8);
                  }
                }}
              />
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Slider label="බෝට්ටු වේගය (ස්ථිති ජලයේ) v_b" en="boat speed" value={vb} min={1} max={12} step={0.2} onChange={setVb} unit=" m/s" />
                <Slider label="ගංගා ප්‍රවාහය v_r" en="current" value={vr} min={0} max={8} step={0.2} onChange={setVr} unit=" m/s" />
                <Slider label="ධාරාවට සාපේක්ෂ කෝණය φ" en="heading angle" value={phi} min={20} max={160} step={1} onChange={setPhi} unit="°" />
                <Slider label="ගංගා පළල d" en="river width" value={riverW} min={20} max={300} step={10} onChange={setRiverW} unit=" m" />
              </div>
            </>
          )}
        </Card>

        <div className="space-y-3">
          {mode === 'vt' && (
            <Card title="ගණනය">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="ත්වරණය (අනුක්‍රමණය)" value={nf(acc, 2) + ' m/s²'} tone="ember" />
                  <Stat label="මුළු කාලය" value={nf(t1 + t2, 1) + ' s'} />
                  <Stat label="විස්ථාපනය (වර්ගඵලය)" value={nf(disp, 2) + ' m'} tone="teal" />
                  <Stat label="අවසන් ප්‍රවේගය" value={nf(v1, 2) + ' m/s'} tone="rose" />
                </div>
                <Formula tex={`s=\\underbrace{\\tfrac12(u+v_1)t_1}_{\\text{ත්‍රිකෝණය}}+\\underbrace{v_1t_2}_{\\text{ඍජුකෝණාස්‍රය}}=${nf(disp, 2)}\\ \\text{m}`} />
                <p className="text-[11.5px] leading-relaxed text-slate-400">
                  අනුක්‍රමණය = ත්වරණය; වර්ගඵලය = විස්ථාපනය. ප්‍රස්තාරය අක්ෂය හරහා ගියහොත් එම වර්ගඵලය සෘණ වේ.
                </p>
              </div>
            </Card>
          )}

          {mode === 'projectile' && (
            <Card title="ගණනය">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="පියාසර කාලය T" value={nf(proj.T, 2) + ' s'} tone="ember" />
                  <Stat label="පරාසය R" value={nf(proj.R, 2) + ' m'} tone="teal" />
                  <Stat label="උපරිම උස H" value={nf(proj.H, 2) + ' m'} tone="rose" />
                  <Stat label="u_x හා u_y" value={`${nf(proj.ux, 1)}, ${nf(proj.uy, 1)}`} />
                </div>
                {beta === 0 ? (
                  <Formula tex={'T=\\frac{2u\\sin\\alpha}{g},\\quad R=\\frac{u^2\\sin2\\alpha}{g},\\quad H=\\frac{u^2\\sin^2\\alpha}{2g}'} />
                ) : (
                  <Formula tex={`T=\\frac{2u\\sin(\\alpha-\\beta)}{g\\cos\\beta},\\quad R=\\frac{2u^2\\sin(\\alpha-\\beta)\\cos\\alpha}{g\\cos^2\\beta}`} />
                )}
                <div className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
                  <M tex={`y=x\\tan\\alpha-\\frac{gx^2}{2u^2\\cos^2\\alpha}`} block />
                </div>
              </div>
            </Card>
          )}

          {mode === 'relative' && (
            <Card title="තරණය">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="තරණ කාලය" value={tCross > 0 && isFinite(tCross) ? nf(tCross, 2) + ' s' : '—'} tone="ember" />
                  <Stat label="පාවීම (drift)" value={nf(drift, 1) + ' m'} tone={Math.abs(drift) < 0.5 ? 'teal' : 'rose'} />
                  <Stat label="ප්‍රතිඵල ප්‍රවේගය" value={nf(Math.hypot(vb * Math.cos(th) + vr, vb * Math.sin(th)), 2) + ' m/s'} tone="teal" />
                  <Stat label="ඍජු තරණය" value={straight ? 'ඔව් ✓' : 'නැත'} />
                </div>
                <Formula tex={`t=\\frac{d}{v_b\\sin\\phi},\\quad \\text{drift}=(v_r-v_b\\cos\\phi)t`} />
                <p className="text-[11.5px] leading-relaxed text-slate-400"><MathText text={"කෙටිම කාලය සඳහා φ = 90° (ඍජුව හරස් කරන්න); එවිට drift = $v_r d/v_b$. ඍජුව තීරයට යාමට φ = cos⁻¹(v_r/v_b)."} /></p>
              </div>
            </Card>
          )}

          <Card title="A/L උපදෙස්">
            <TipList items={[
              "ධන දිශාවක් තෝරා සියලු දෛශික එකම රාමුවක ලියන්න.",
              "ක්ෂිප්‍ය චලිතයේදී $u_x = u\\cos\\alpha$ නියතයි.",
              "ආනත තලයක් මතට ව්‍යාපනයේදී $\\alpha$ සිට තලයේ ආනතිය අඩු කරන්න.",
              "සාපේක්ෂ ප්‍රවේගය $\\vec v_{A/B}=\\vec v_A-\\vec v_B$ — ලකුණු ගැන අවධානයෙන්.",
              "බෝට්ටු ප්‍රශ්නවල ප්‍රවේගය ස්ථිති ජලයට සාපේක්ෂ බව මතක තබාගන්න.",
            ]} />
          </Card>
        </div>
      </div>
    </div>
  );
}
