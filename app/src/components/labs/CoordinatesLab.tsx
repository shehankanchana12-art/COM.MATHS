import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'line' | 'circle';

export default function CoordinatesLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('line');

  const [x1, setX1] = useState(-2);
  const [y1, setY1] = useState(-1);
  const [x2, setX2] = useState(3);
  const [y2, setY2] = useState(2);
  const [px, setPx] = useState(4);
  const [py, setPy] = useState(-3);

  const [h, setH] = useState(1);
  const [k, setK] = useState(0.5);
  const [r, setR] = useState(2.5);
  const [ex, setEx] = useState(5);
  const [ey, setEy] = useState(3);

  const m = x2 === x1 ? Infinity : (y2 - y1) / (x2 - x1);
  const c = isFinite(m) ? y1 - m * x1 : NaN;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const perp = isFinite(m) ? Math.abs(m * px - py + c) / Math.sqrt(m * m + 1) : Math.abs(px - x1);
  const mid = [(x1 + x2) / 2, (y1 + y2) / 2];

  // circle: chord of contact from external point
  const dCentre = Math.hypot(ex - h, ey - k);
  const tangentLen = Math.sqrt(Math.max(0, dCentre * dCentre - r * r));
  const outside = dCentre > r;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'line', label: 'සරල රේඛාව' },
            { id: 'circle', label: 'වෘත්තය' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      {mode === 'line' ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
          <Card title="රේඛාව හා ලක්ෂ්‍ය">
            <PlotCanvas
              xMin={-7}
              xMax={7}
              yMin={-5}
              yMax={5}
              height={300}
              draw={({ axes, line, point, text }) => {
                axes();
                if (isFinite(m)) {
                  line(
                    [
                      [-7, m * -7 + c],
                      [7, m * 7 + c],
                    ],
                    C.sky,
                    2.4,
                  );
                }
                point(x1, y1, C.ember, 5);
                point(x2, y2, C.teal, 5);
                text(x1, y1, 'A', C.ember, -14, -6);
                text(x2, y2, 'B', C.teal, 8, -6);
                point(px, py, C.rose, 5);
                text(px, py, 'P', C.rose, 8, -8);
                line([[px, py], [px, isFinite(m) ? m * px + c : py]], 'rgba(251,113,133,0.6)', 1.6, [5, 4]);
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="A:x" value={x1} min={-6} max={6} step={0.5} onChange={setX1} />
              <Slider label="A:y" value={y1} min={-4} max={4} step={0.5} onChange={setY1} />
              <Slider label="B:x" value={x2} min={-6} max={6} step={0.5} onChange={setX2} />
              <Slider label="B:y" value={y2} min={-4} max={4} step={0.5} onChange={setY2} />
              <Slider label="P:x" value={px} min={-6} max={6} step={0.5} onChange={setPx} />
              <Slider label="P:y" value={py} min={-4} max={4} step={0.5} onChange={setPy} />
            </div>
          </Card>
          <Card title="ගණනය">
            <Formula tex={`m=\\frac{${nf(y2, 1)}-${nf(y1, 1)}}{${nf(x2, 1)}-${nf(x1, 1)}}=${isFinite(m) ? nf(m, 2) : '\\infty'}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="දුර AB" value={nf(dist, 3)} tone="teal" />
              <Stat label="මධ්‍ය ලක්ෂ්‍යය" value={`(${nf(mid[0], 1)}, ${nf(mid[1], 1)})`} />
              <Stat label="ලම්බ දුර P සිට රේඛාවට" value={nf(perp, 3)} tone="ember" />
              <Stat label="අනුක්‍රමණය m" value={isFinite(m) ? nf(m, 2) : '∞'} />
            </div>
            <div className="mt-2 rounded-lg border border-ember/25 bg-ember/[0.07] px-2.5 py-2 text-[11.5px] text-ember">
              {isFinite(m) ? (
                <M tex={`y=${nf(m, 2)}x${c >= 0 ? '+' : '-'}${nf(Math.abs(c), 2)}`} block />
              ) : (
                <M tex={`x=${nf(x1, 1)}`} block />
              )}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              ලම්බ බෑවුම −1/m. ලම්බ දුර සූත්‍රය |ax₁+by₁+c|/√(a²+b²).
            </p>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
          <Card title="වෘත්තය හා බාහිර ලක්ෂ්‍යය">
            <PlotCanvas
              xMin={-6}
              xMax={8}
              yMin={-5}
              yMax={6}
              height={300}
              draw={({ ctx, axes, line, point, text, sx, sy }) => {
                axes();
                ctx.save();
                ctx.strokeStyle = C.sky;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(sx(h), sy(k), r * (sx(1) - sx(0)), 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                point(h, k, C.ember, 4);
                text(h, k, 'C', C.ember, 6, 12);
                point(ex, ey, C.rose, 5);
                text(ex, ey, 'P', C.rose, 8, -8);
                line([[ex, ey], [h, k]], 'rgba(255,255,255,0.25)', 1.2, [4, 4]);
                if (outside) {
                  // draw the two tangents (approximate contact points)
                  const ang = Math.atan2(ey - k, ex - h);
                  const off = Math.acos(r / dCentre);
                  [ang + off, ang - off].forEach((ang2) => {
                    const tx = h + r * Math.cos(ang2);
                    const ty = k + r * Math.sin(ang2);
                    line([[ex, ey], [tx, ty]], 'rgba(45,212,191,0.8)', 1.6);
                    point(tx, ty, C.teal, 3.5);
                  });
                }
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Slider label="මධ්‍යය h" value={h} min={-4} max={4} step={0.5} onChange={setH} />
              <Slider label="මධ්‍යය k" value={k} min={-3} max={3} step={0.5} onChange={setK} />
              <Slider label="අරය r" value={r} min={0.5} max={4} step={0.25} onChange={setR} />
              <Slider label="P:x" value={ex} min={-5} max={7} step={0.5} onChange={setEx} />
              <Slider label="P:y" value={ey} min={-4} max={5} step={0.5} onChange={setEy} />
            </div>
          </Card>
          <Card title="වෘත්තයේ ගුණ">
            <Formula tex={`(x-${nf(h, 1)})^2+(y-${nf(k, 1)})^2=${nf(r * r, 2)}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="මධ්‍ය-ලක්ෂ්‍ය දුර" value={nf(dCentre, 3)} />
              <Stat label="ස්පර්ශක දිග" value={outside ? nf(tangentLen, 3) : '—'} tone="teal" />
              <Stat label="ලක්ෂ්‍යයේ පිහිටීම" value={outside ? 'බාහිර' : Math.abs(dCentre - r) < 1e-6 ? 'මත' : 'ඇතුළත'} tone="ember" />
              <Stat label="අරය" value={nf(r, 2)} />
            </div>
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11px] leading-relaxed text-slate-400">
              {outside ? (
                <M tex={`\\text{ජ්‍යා ස්පර්ශන රේඛාව } (x_1-${nf(h, 1)})(x-${nf(h, 1)})+(y_1-${nf(k, 1)})(y-${nf(k, 1)})=${nf(r * r, 2)}`} block />
              ) : (
                <span>P වෘත්තය ඇතුළත හෝ මත ඇති විට ස්පර්ශක නොඇදේ.</span>
              )}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              සාමාන්‍ය ස්වරූපය x²+y²+2gx+2fy+c=0 ⇒ මධ්‍යය (−g,−f), අරය √(g²+f²−c).
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
