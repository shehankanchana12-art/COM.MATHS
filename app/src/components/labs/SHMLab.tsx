import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

export default function SHMLab({ onStudy }: { onStudy: () => void }) {
  const [A, setA] = useState(3);
  const [omega, setOmega] = useState(1.5);
  const [t, setT] = useState(0.8);
  const [mass, setMass] = useState(1);

  const x = A * Math.sin(omega * t);
  const v = A * omega * Math.cos(omega * t);
  const acc = -omega * omega * x;
  const T = (2 * Math.PI) / omega;
  const ek = 0.5 * mass * v * v;
  const ep = 0.5 * mass * omega * omega * x * x;
  const total = 0.5 * mass * omega * omega * A * A;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="chip">a = −ω²x</span>
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.15fr_1fr]">
        <Card title="ස.අ.ච චලිතය (වෘත්ත ප්‍රක්ෂේපණය)">
          <PlotCanvas
            xMin={-A - 1}
            xMax={A + 1}
            yMin={-A - 1}
            yMax={A + 1}
            height={250}
            draw={({ axes, line, point, text, arrow }) => {
              axes({ grid: false, labels: false });
              line([[0, -A], [0, A]], 'rgba(226,232,240,0.3)', 1.5);
              line([[-A, 0], [A, 0]], 'rgba(226,232,240,0.3)', 1.5);
              // reference circle
              line(
                Array.from({ length: 80 }, (_, i) => {
                  const th = (i / 79) * Math.PI * 2;
                  return [A * Math.cos(th), A * Math.sin(th)] as [number, number];
                }),
                'rgba(255,255,255,0.12)',
                1,
              );
              const phase = omega * t;
              const px = A * Math.cos(phase);
              const py = A * Math.sin(phase);
              arrow(0, 0, px, py, C.sky, 1.8);
              point(px, py, C.sky, 4);
              // projection onto x axis
              line([[px, py], [x, 0]], 'rgba(45,212,191,0.5)', 1.2, [4, 4]);
              point(x, 0, C.ember, 6);
              arrow(0, 0, x, 0, 'rgba(245,158,11,0.7)', 2);
              text(x, 0, `x=${nf(x, 2)}`, C.ember, -10, 18);
              text(A * 0.75, A * 0.75, 'ω t', '#fff', 0, 0);
            }}
          />
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Slider label="විස්තාරය A" value={A} min={0.5} max={5} step={0.25} onChange={setA} />
            <Slider label="ω" unit="rad/s" value={omega} min={0.5} max={4} step={0.1} onChange={setOmega} />
            <Slider label="කාලය t" unit="s" value={t} min={0} max={6} step={0.05} onChange={setT} />
          </div>
        </Card>

        <Card title="විස්ථාපන, ප්‍රවේග හා ත්වරණ ප්‍රස්තාර">
          <PlotCanvas
            xMin={0}
            xMax={6}
            yMin={-Math.max(A * omega * omega, A * omega, A) * 1.1}
            yMax={Math.max(A * omega * omega, A * omega, A) * 1.1}
            height={250}
            draw={({ axes, line }) => {
              axes();
              const samples = (fn: (s: number) => number, color: string, w = 2) =>
                line(
                  Array.from({ length: 220 }, (_, i) => [(i / 219) * 6, fn((i / 219) * 6)] as [number, number]),
                  color,
                  w,
                );
              samples((s) => A * Math.sin(omega * s), C.ember, 2.4);
              samples((s) => A * omega * Math.cos(omega * s), C.teal, 1.8);
              samples((s) => -omega * omega * A * Math.sin(omega * s), C.rose, 1.4);
              line([[t, -10], [t, 10]], 'rgba(255,255,255,0.25)', 1, [4, 4]);
            }}
          />
          <div className="mt-2 flex flex-wrap gap-2 text-[10.5px]">
            <span className="chip border-ember/40 text-ember">x(t)</span>
            <span className="chip border-teal/40 text-teal">v(t)</span>
            <span className="chip border-rose-400/40 text-rose-300">a(t)</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card title="අගයන්">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="x" value={nf(x, 3)} unit="m" tone="ember" />
            <Stat label="v" value={nf(v, 3)} unit="m/s" tone="teal" />
            <Stat label="a" value={nf(acc, 3)} unit="m/s²" tone="rose" />
            <Stat label="ආවර්තය T" value={nf(T, 3)} unit="s" />
            <Stat label="උපරිම ප්‍රවේගය" value={nf(A * omega, 2)} unit="m/s" />
            <Stat label="උපරිම ත්වරණය" value={nf(A * omega * omega, 2)} unit="m/s²" />
          </div>
          <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
            <M tex={`v=\\pm\\omega\\sqrt{A^2-x^2}=${nf(v, 2)},\\quad a=-\\omega^2x=${nf(acc, 2)}`} block />
          </div>
        </Card>
        <Card title="ශක්තිය">
          <Formula tex={`E=\\tfrac12m\\omega^2A^2=${nf(total, 2)}\\ \\text{J}`} />
          <div className="mt-3 space-y-2">
            {[
              { label: 'චාලක ශක්තිය', v: ek, c: 'bg-teal' },
              { label: 'අවස්ථිති ශක්තිය', v: ep, c: 'bg-ember' },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                  <span>{row.label}</span>
                  <span className="num">{nf(row.v, 2)} J</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full ${row.c}`} style={{ width: `${Math.min(100, (row.v / (total || 1)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Slider label="ස්කන්ධය m" unit="kg" value={mass} min={0.5} max={5} step={0.5} onChange={setMass} />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            මුළු ශක්තිය නියතයි; අන්තවල සියල්ල අවස්ථිති ශක්තිය, මධ්‍යයේ සියල්ල චාලක ශක්තිය.
          </p>
        </Card>
      </div>
    </div>
  );
}
