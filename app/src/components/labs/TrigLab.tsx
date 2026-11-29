import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf, sample } from '../../lib/mathUtils';

type Fn = 'sin' | 'cos' | 'tan';

export default function TrigLab({ onStudy }: { onStudy: () => void }) {
  const [theta, setTheta] = useState(40);
  const [fn, setFn] = useState<Fn>('sin');
  const [amp, setAmp] = useState(1);
  const [freq, setFreq] = useState(1);
  const [phase, setPhase] = useState(0);

  const rad = (theta * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const tan = Math.abs(cos) < 1e-6 ? NaN : sin / cos;

  const f = (x: number) => amp * (fn === 'sin' ? Math.sin(freq * x + phase) : fn === 'cos' ? Math.cos(freq * x + phase) : Math.tan(freq * x + phase));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={fn}
          onChange={setFn}
          options={[
            { id: 'sin', label: 'sin θ' },
            { id: 'cos', label: 'cos θ' },
            { id: 'tan', label: 'tan θ' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title="ඒකක වෘත්තය">
          <PlotCanvas
            xMin={-1.35}
            xMax={1.35}
            yMin={-1.35}
            yMax={1.35}
            height={280}
            draw={({ axes, line, point, text, arrow }) => {
              axes({ grid: false, labels: false });
              line(
                Array.from({ length: 90 }, (_, i) => {
                  const a = (i / 89) * Math.PI * 2;
                  return [Math.cos(a), Math.sin(a)] as [number, number];
                }),
                'rgba(226,232,240,0.5)',
                2,
              );
              line([[-1.2, 0], [1.2, 0]], 'rgba(255,255,255,0.25)', 1);
              line([[0, -1.2], [0, 1.2]], 'rgba(255,255,255,0.25)', 1);
              line([[0, 0], [cos, sin]], C.ember, 2);
              arrow(cos, 0, cos, sin, C.teal, 1.8);
              arrow(0, sin, cos, sin, C.sky, 1.8);
              point(cos, sin, C.ember, 5);
              text(cos, sin, `(${nf(cos, 2)}, ${nf(sin, 2)})`, '#fff', 8, -8);
              text(0, 0.55, `θ = ${theta}°`, C.lime, -20, 0);
            }}
          />
          <div className="mt-2">
            <Slider label="කෝණය θ" unit="°" value={theta} min={0} max={360} step={1} onChange={setTheta} digits={0} />
          </div>
        </Card>

        <Card title="ප්‍රස්තාරය y = a f(bx + c)">
          <PlotCanvas
            xMin={-Math.PI}
            xMax={2 * Math.PI}
            yMin={-3}
            yMax={3}
            height={280}
            draw={({ axes, line }) => {
              axes();
              sample(f, -Math.PI, 2 * Math.PI, 800).forEach((seg) => line(seg, C.sky, 2.2));
              line(
                [
                  [rad, -3],
                  [rad, 3],
                ],
                'rgba(245,158,11,0.6)',
                1,
                [4, 4],
              );
            }}
          />
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Slider label="විස්තාරය a" value={amp} min={0.2} max={3} step={0.1} onChange={setAmp} />
            <Slider label="ආවර්ත b" value={freq} min={0.5} max={4} step={0.5} onChange={setFreq} />
            <Slider label="පථය c" value={phase} min={-3} max={3} step={0.2} onChange={setPhase} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card title="අගයන්">
          <div className="grid grid-cols-3 gap-2">
            <Stat label="sin θ" value={nf(sin, 4)} tone="ember" />
            <Stat label="cos θ" value={nf(cos, 4)} tone="teal" />
            <Stat label="tan θ" value={isFinite(tan) ? nf(tan, 4) : '∞'} tone="rose" />
          </div>
          <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
            <M tex={`\\theta=${theta}^\\circ=${nf(rad, 3)}\\text{ rad},\\quad \\text{තලචතුර්ථය }${Math.floor(theta / 90) + 1}`} block />
          </div>
        </Card>
        <Card title="සමජාතීය ස්වරූපය">
          <Formula tex="a\sin\theta+b\cos\theta=R\sin(\theta+\alpha)" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { a: 3, b: 4 },
              { a: 5, b: 12 },
              { a: 1, b: 1 },
            ].map(({ a, b }) => {
              const R = Math.hypot(a, b);
              return (
                <span key={`${a}-${b}`} className="chip font-mono">
                  {a}sinθ+{b}cosθ → R={nf(R, 2)}
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
            උපරිම අගය R = √(a²+b²); අවම −R. සමීකරණ විසඳීමට R sin(θ+α) = k ලෙස ලියන්න.
          </p>
        </Card>
      </div>
    </div>
  );
}
