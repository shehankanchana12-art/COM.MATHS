import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

const D2R = Math.PI / 180;

export default function VectorsLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<'sum' | 'dot' | 'resolve'>('sum');
  const [ma, setMa] = useState(5);
  const [angA, setAngA] = useState(25);
  const [mb, setMb] = useState(4);
  const [angB, setAngB] = useState(115);
  const [force, setForce] = useState(10);
  const [theta, setTheta] = useState(35);

  const ax = ma * Math.cos(angA * D2R);
  const ay = ma * Math.sin(angA * D2R);
  const bx = mb * Math.cos(angB * D2R);
  const by = mb * Math.sin(angB * D2R);
  const rx = ax + bx;
  const ry = ay + by;
  const rmag = Math.hypot(rx, ry);
  const rang = (Math.atan2(ry, rx) * 180) / Math.PI;
  const dot = ax * bx + ay * by;
  const cosT = dot / (ma * mb || 1);
  const between = (Math.acos(Math.min(1, Math.max(-1, cosT))) * 180) / Math.PI;

  const fx = force * Math.cos(theta * D2R);
  const fy = force * Math.sin(theta * D2R);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'sum', label: 'ඓක්‍යය' },
            { id: 'dot', label: 'අදිශ ගුණිතය' },
            { id: 'resolve', label: 'විභේදනය' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
        <Card title="දෛශික තලය">
          <PlotCanvas
            xMin={-10}
            xMax={10}
            yMin={-7}
            yMax={7}
            height={300}
            draw={({ axes, arrow, line, point, text }) => {
              axes();
              if (mode === 'resolve') {
                arrow(0, 0, fx, fy, C.sky, 2.4);
                line([[fx, 0], [fx, fy]], 'rgba(45,212,191,0.7)', 1.4, [5, 4]);
                line([[0, fy], [fx, fy]], 'rgba(245,158,11,0.7)', 1.4, [5, 4]);
                arrow(0, 0, fx, 0, C.teal, 1.8);
                arrow(0, 0, 0, fy, C.ember, 1.8);
                text(fx, fy, `${nf(force, 1)} N`, '#fff', 8, -8);
                return;
              }
              arrow(0, 0, ax, ay, C.ember, 2.4);
              text(ax, ay, 'a', C.ember, 8, -8);
              arrow(0, 0, bx, by, C.teal, 2.4);
              text(bx, by, 'b', C.teal, 8, -8);
              // parallelogram
              line([[ax, ay], [rx, ry]], 'rgba(226,232,240,0.35)', 1.2, [4, 4]);
              line([[bx, by], [rx, ry]], 'rgba(226,232,240,0.35)', 1.2, [4, 4]);
              arrow(0, 0, rx, ry, C.rose, 2.8);
              text(rx, ry, 'a+b', C.rose, 8, -10);
              point(rx, ry, C.rose, 4);
            }}
          />
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {mode === 'resolve' ? (
              <>
                <Slider label="බලය F" unit="N" value={force} min={1} max={20} step={1} onChange={setForce} digits={0} />
                <Slider label="කෝණය θ" unit="°" value={theta} min={0} max={90} step={1} onChange={setTheta} digits={0} />
              </>
            ) : (
              <>
                <Slider label="|a|" value={ma} min={1} max={9} step={0.5} onChange={setMa} />
                <Slider label="a හි කෝණය" unit="°" value={angA} min={0} max={180} step={1} onChange={setAngA} digits={0} />
                <Slider label="|b|" value={mb} min={1} max={9} step={0.5} onChange={setMb} />
                <Slider label="b හි කෝණය" unit="°" value={angB} min={0} max={180} step={1} onChange={setAngB} digits={0} />
              </>
            )}
          </div>
        </Card>

        <Card title="ගණනය">
          {mode === 'resolve' ? (
            <>
              <Formula tex={`F_x=${nf(fx, 2)},\\quad F_y=${nf(fy, 2)}`} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="තිරස් සංරචකය" value={nf(fx, 2)} unit="N" tone="teal" />
                <Stat label="සිරස් සංරචකය" value={nf(fy, 2)} unit="N" tone="ember" />
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
                කෝණය මනින්නේ කුමන අක්ෂය සමඟද යන්න නිවැරදිව තෝරන්න: ක්ෂිතිජය සමඟ θ නම් Fₓ = F cos θ,
                F_y = F sin θ. සිරස සමඟ නම් මාරු වේ.
              </p>
            </>
          ) : (
            <>
              <Formula tex={`\\vec a+\\vec b=(${nf(rx, 2)},\\ ${nf(ry, 2)}),\\quad |\\vec a+\\vec b|=${nf(rmag, 3)}`} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="ඓක්‍යයේ දිශාව" value={`${nf(rang, 1)}°`} tone="ember" />
                <Stat label="|a|, |b|" value={`${nf(ma, 1)}, ${nf(mb, 1)}`} />
                <Stat label="a·b" value={nf(dot, 3)} tone="teal" />
                <Stat label="a,b අතර කෝණය" value={`${nf(between, 1)}°`} tone="rose" />
              </div>
              <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
                {Math.abs(dot) < 1e-6 ? (
                  <M tex="\\vec a\\cdot\\vec b=0 \\Rightarrow \\vec a\\perp\\vec b" block />
                ) : (
                  <M tex={`\\cos\\theta=\\frac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|}=${nf(cosT, 3)}`} block />
                )}
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
