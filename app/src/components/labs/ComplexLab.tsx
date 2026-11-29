import { useState } from 'react';
import { Info, MousePointer2 } from 'lucide-react';
import { PlotCanvas, C, clamp } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat, TipList } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'polar' | 'roots' | 'demoivre' | 'locus';

export default function ComplexLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('polar');
  const [z, setZ] = useState<{ x: number; y: number }>({ x: 2.2, y: 1.6 });
  const [n, setN] = useState(5);
  const [power, setPower] = useState(3);
  const [r, setR] = useState(2);
  const [alpha, setAlpha] = useState(45);
  const [locus, setLocus] = useState<'circle' | 'bisector' | 'ray'>('circle');

  const mod = Math.hypot(z.x, z.y);
  const arg = Math.atan2(z.y, z.x);
  const deg = (arg * 180) / Math.PI;

  const rootsOfUnity = Array.from({ length: n }, (_, k) => {
    const ang = (2 * Math.PI * k) / n;
    return { x: mod * Math.cos(ang), y: mod * Math.sin(ang) };
  });
  const powerPt = {
    x: Math.pow(mod, power) * Math.cos(power * arg),
    y: Math.pow(mod, power) * Math.sin(power * arg),
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'polar', label: 'මාපාංක–තර්ක' },
            { id: 'roots', label: 'n වැනි මූලයන්' },
            { id: 'demoivre', label: 'ඩි මොයිවර්' },
            { id: 'locus', label: 'ස්ථාන පථ' },
          ]}
        />
        <button onClick={onStudy} className="btn">
          <Info size={13} /> සිද්ධාන්ත
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.5fr_1fr]">
        <Card title={<span>ආගන්ඩ් තලය <span className="font-serifSi text-[10px] italic text-teal">(Argand diagram)</span></span>} right={<span className="chip"><MousePointer2 size={10} /> z අදින්න</span>}>
          <PlotCanvas
            xMin={-6}
            xMax={6}
            yMin={-4}
            yMax={4}
            height={360}
            draw={({ axes, line, point, text, ctx, sx, sy, label }) => {
              axes();
              // unit circle
              const circ: [number, number][] = [];
              for (let i = 0; i <= 200; i++) {
                const t = (i / 200) * Math.PI * 2;
                circ.push([Math.cos(t), Math.sin(t)]);
              }
              line(circ, 'rgba(148,163,184,0.28)', 1, [4, 4]);
              label('|z| = 1', sx(0.75) - 20, sy(0.78), 'rgba(148,163,184,0.6)');

              if (mode === 'locus') {
                const cx = z.x;
                const cy = z.y;
                if (locus === 'circle') {
                  const pts: [number, number][] = [];
                  for (let i = 0; i <= 200; i++) {
                    const t = (i / 200) * Math.PI * 2;
                    pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
                  }
                  ctx.save();
                  ctx.fillStyle = 'rgba(45,212,191,0.10)';
                  ctx.beginPath();
                  pts.forEach((p, i) => (i ? ctx.lineTo(sx(p[0]), sy(p[1])) : ctx.moveTo(sx(p[0]), sy(p[1]))));
                  ctx.closePath();
                  ctx.fill();
                  ctx.restore();
                  line(pts, C.teal, 2.2);
                  point(cx, cy, C.ember, 4.5);
                  text(cx, cy, `z₀ = ${nf(cx, 2)}${cy >= 0 ? '+' : '−'}${nf(Math.abs(cy), 2)}i`, C.ember, 8, -8);
                }
                if (locus === 'bisector') {
                  // |z - A| = |z - B| with A = z (draggable), B = (-1.5, 1.5)
                  const A = z;
                  const B = { x: -1.5, y: 1.5 };
                  const mx = (A.x + B.x) / 2;
                  const my = (A.y + B.y) / 2;
                  const dx = B.x - A.x;
                  const dy = B.y - A.y;
                  const px = -dy;
                  const py = dx;
                  line([[mx - px * 3, my - py * 3], [mx + px * 3, my + py * 3]], C.teal, 2.2);
                  point(A.x, A.y, C.rose, 4.5);
                  point(B.x, B.y, C.sky, 4.5);
                  label('A', sx(A.x) + 6, sy(A.y) - 6, C.rose);
                  label('B', sx(B.x) + 6, sy(B.y) - 6, C.sky);
                }
                if (locus === 'ray') {
                  const a = (alpha * Math.PI) / 180;
                  line([[z.x, z.y], [z.x + 9 * Math.cos(a), z.y + 9 * Math.sin(a)]], C.teal, 2.2, [6, 4]);
                  point(z.x, z.y, C.ember, 4.5);
                  text(z.x, z.y, 'z₀', C.ember, 6, -8);
                }
                return;
              }

              // axes labels
              text(5.3, 0, 'Re', 'rgba(226,232,240,0.45)', 0, -6);
              text(0, 3.7, 'Im', 'rgba(226,232,240,0.45)', 6, 0);

              // z vector
              line([[0, 0], [z.x, z.y]], C.ember, 2.6);
              ctx.save();
              ctx.strokeStyle = 'rgba(245,158,11,0.75)';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(sx(0), sy(0));
              ctx.arc(sx(0), sy(0), Math.min(48, mod * 26), 0, -arg, arg > 0);
              ctx.stroke();
              ctx.restore();
              line([[z.x, z.y], [z.x, 0]], 'rgba(255,255,255,0.25)', 1, [3, 3]);
              line([[z.x, z.y], [0, z.y]], 'rgba(255,255,255,0.25)', 1, [3, 3]);
              point(z.x, z.y, C.ember, 6);

              if (mode === 'roots') {
                rootsOfUnity.forEach((p, k) => {
                  point(p.x, p.y, k === 0 ? C.lime : C.teal, 4.5);
                  text(p.x, p.y, `ω${sub(k)}`, k === 0 ? C.lime : C.teal, 7, 12);
                });
                const poly: [number, number][] = rootsOfUnity.map((p) => [p.x, p.y]);
                poly.push([rootsOfUnity[0].x, rootsOfUnity[0].y]);
                line(poly, 'rgba(45,212,191,0.45)', 1.2, [4, 4]);
              }
              if (mode === 'demoivre') {
                point(powerPt.x, powerPt.y, C.violet, 6);
                line([[0, 0], [powerPt.x, powerPt.y]], C.violet, 2, [5, 3]);
                text(powerPt.x, powerPt.y, `z^${power}`, C.violet, 8, -8);
              }
              text(z.x, z.y, `z = ${nf(z.x, 2)} ${z.y >= 0 ? '+' : '−'} ${nf(Math.abs(z.y), 2)}i`, '#e2e8f0', 8, 18);
            }}
            onDrag={(x, y) => setZ({ x: clamp(x, -5.6, 5.6), y: clamp(y, -3.7, 3.7) })}
            cursor="grab"
          />

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {mode === 'roots' && <Slider label="n (මූල ගණන)" en="n-th roots" value={n} min={2} max={12} step={1} onChange={setN} />}
            {mode === 'demoivre' && <Slider label="බලය n" en="power" value={power} min={-6} max={8} step={1} onChange={setPower} />}
            {mode === 'locus' && (
              <Slider label="අරය r" en="radius" value={r} min={0.2} max={3.5} step={0.05} onChange={setR} />
            )}
            {mode === 'locus' && locus === 'ray' && <Slider label="තර්කය α (°)" en="argument" value={alpha} min={-180} max={180} step={1} onChange={setAlpha} />}
            {mode === 'locus' && (
              <Segmented
                value={locus}
                onChange={setLocus}
                options={[
                  { id: 'circle', label: '|z−z₀| = r' },
                  { id: 'bisector', label: '|z−A| = |z−B|' },
                  { id: 'ray', label: 'arg(z−z₀) = α' },
                ]}
                className="sm:col-span-2"
              />
            )}
          </div>
        </Card>

        <div className="space-y-3">
          <Card title={<span>විශ්ලේෂණය <span className="font-serifSi text-[10px] italic text-teal">(Analysis)</span></span>}>
            <div className="space-y-2">
              <Formula tex={`z=${nf(z.x, 2)}${z.y >= 0 ? '+' : '-'}${nf(Math.abs(z.y), 2)}i,\\quad \\bar z=${nf(z.x, 2)}${z.y >= 0 ? '-' : '+'}${nf(Math.abs(z.y), 2)}i`} />
              <div className="grid grid-cols-2 gap-2">
                <Stat label={<span>මාපාංකය |z|</span>} value={nf(mod, 4)} tone="ember" />
                <Stat label={<span>තර්කය arg z</span>} value={`${nf(deg, 1)}° = ${nf(arg, 3)}`} tone="teal" />
                <Stat label={<span>z²</span>} value={`${nf(z.x * z.x - z.y * z.y, 2)}${2 * z.x * z.y >= 0 ? '+' : '−'}${nf(Math.abs(2 * z.x * z.y), 2)}i`} />
                <Stat label={<span>1/z</span>} value={`${nf(z.x / (mod * mod), 2)}${-z.y >= 0 ? '+' : '−'}${nf(Math.abs(z.y) / (mod * mod), 2)}i`} />
              </div>
              <div className="rounded-lg border border-ember/25 bg-ember/[0.07] px-2.5 py-2 text-[12px] text-ember">
                {mode === 'polar' && <M tex={`z=r(\\cos\\theta+i\\sin\\theta)=${nf(mod, 2)}\\left(\\cos ${nf(deg, 1)}^{\\circ}+i\\sin ${nf(deg, 1)}^{\\circ}\\right)`} block />}
                {mode === 'roots' && (
                  <M tex={`z_k=${nf(mod, 2)}^{1/${n}}\\left[\\cos\\frac{${nf(deg, 1)}^{\\circ}+360^{\\circ}k}{${n}}+i\\sin\\frac{${nf(deg, 1)}^{\\circ}+360^{\\circ}k}{${n}}\\right]`} block />
                )}
                {mode === 'demoivre' && <M tex={`z^{${power}}=${nf(mod, 2)}^{${power}}\\left(\\cos ${power}\\theta+i\\sin ${power}\\theta\\right)`} block />}
                {mode === 'locus' && locus === 'circle' && <M tex={`|z-z_0|=${nf(r, 2)}\\ \\text{— මධ්‍යය } z_0,\\ \\text{අරය } ${nf(r, 2)}`} block />}
                {mode === 'locus' && locus === 'bisector' && <M tex={'|z-A|=|z-B|\\ \\text{— AB හි සමච්ඡේදකය}'} block />}
                {mode === 'locus' && locus === 'ray' && <M tex={`\\arg(z-z_0)=${alpha}^{\\circ}\\ \\text{— අර්ධ රේඛාවක්}`} block />}
              </div>
            </div>
          </Card>
          <Card title="A/L උපදෙස්">
            <TipList items={[
              "තර්කය නිවැරදි තලචතුර්ථයට අනුව තෝරන්න ($-\\pi<\\theta\\le\\pi$).",
              "$z^n$ සඳහා මාපාංකය $r^n$, තර්කය $n\\theta$.",
              "ඒකකයේ $n$ වැනි මූලයන් $n$ක් — ඒවායේ ඓක්‍යය $0$.",
              "$|z-z_0|=r$ වෘත්තයක්; $|z-z_0|\\le r$ තැටියක්.",
              "$|z|^2=z\\bar z$ — මාපාංක ගැටලු සරල කිරීමට යොදන්න.",
            ]} />
          </Card>
        </div>
      </div>
    </div>
  );
}

const sub = (k: number) => ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉', '₁₀', '₁₁'][k] ?? String(k);
