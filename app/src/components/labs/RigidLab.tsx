import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'moment' | 'friction' | 'com';

export default function RigidLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('moment');
  const [w1, setW1] = useState(40);
  const [d1, setD1] = useState(2);
  const [w2, setW2] = useState(20);
  const [d2, setD2] = useState(5);
  const [rodLen, setRodLen] = useState(6);

  const mu = 0.45;
  const [angle, setAngle] = useState(30);
  const [mass, setMass] = useState(5);
  const g = 10;
  const along = mass * g * Math.sin((angle * Math.PI) / 180);
  const normal = mass * g * Math.cos((angle * Math.PI) / 180);
  const maxFric = mu * normal;
  const slides = along > maxFric;

  // centre of mass: square lamina with a corner square removed
  const [cut, setCut] = useState(2);
  const [side, setSide] = useState(6);
  const A1 = side * side;
  const A2 = cut * cut;
  const comX = (A1 * (side / 2) - A2 * (cut / 2)) / (A1 - A2);

  const R2 = (w1 * d1 + w2 * d2) / rodLen;
  const R1 = w1 + w2 - R2;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'moment', label: 'මොහොත' },
            { id: 'friction', label: 'ඝර්ෂණය' },
            { id: 'com', label: 'ස්කන්ධ කේන්ද්‍රය' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      {mode === 'moment' && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
          <Card title="ආධාරක දෙකක් මත දඬුව">
            <PlotCanvas
              xMin={-1}
              xMax={rodLen + 1}
              yMin={-3}
              yMax={3}
              height={230}
              draw={({ axes, line, arrow, text, point }) => {
                axes({ grid: false, labels: false });
                line([[0, 0], [rodLen, 0]], C.sky, 4);
                point(0, 0, C.ember, 5);
                point(rodLen, 0, C.ember, 5);
                text(0, 0, 'A', C.ember, -6, 16);
                text(rodLen, 0, 'B', C.ember, 6, 16);
                arrow(d1, 0, d1, -2, C.teal, 2);
                text(d1, -2, `${w1} N`, C.teal, -12, 14);
                arrow(d2, 0, d2, -2, C.rose, 2);
                text(d2, -2, `${w2} N`, C.rose, -12, 14);
                arrow(0, 0, 0, 1.6, C.lime, 2);
                arrow(rodLen, 0, rodLen, 1.6, C.lime, 2);
                text(0, 1.6, `R₁=${nf(R1, 1)}`, C.lime, -10, -6);
                text(rodLen, 1.6, `R₂=${nf(R2, 1)}`, C.lime, -30, -6);
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="බර W₁" unit="N" value={w1} min={0} max={80} step={5} onChange={setW1} digits={0} />
              <Slider label="දුර d₁" unit="m" value={d1} min={0.5} max={rodLen - 0.5} step={0.25} onChange={setD1} />
              <Slider label="බර W₂" unit="N" value={w2} min={0} max={80} step={5} onChange={setW2} digits={0} />
              <Slider label="දුර d₂" unit="m" value={d2} min={0.5} max={rodLen - 0.5} step={0.25} onChange={setD2} />
              <Slider label="දඬුවේ දිග" unit="m" value={rodLen} min={3} max={10} step={0.5} onChange={setRodLen} />
            </div>
          </Card>
          <Card title="සමතුලිතතාව">
            <Formula tex={`R_1+R_2=${w1 + w2}\\ \\text{N},\\quad R_2=\\frac{${w1}(${nf(d1, 2)})+${w2}(${nf(d2, 2)})}{${nf(rodLen, 1)}}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="R₁" value={nf(R1, 2)} unit="N" tone="teal" />
              <Stat label="R₂" value={nf(R2, 2)} unit="N" tone="ember" />
              <Stat label="මුළු බර" value={nf(w1 + w2, 1)} unit="N" />
              <Stat label="A වටා මොහොත" value={nf(w1 * d1 + w2 * d2, 1)} unit="N m" />
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
              දෘඩ වස්තුවකට ΣF = 0 පමණක් ප්‍රමාණවත් නොවේ — ΣM = 0 ද අවශ්‍යයි. එක් ආධාරකයක් වටා මොහොත ගැනීමෙන්
              අනෙක් ප්‍රතික්‍රියාව ඉවත් වේ.
            </p>
          </Card>
        </div>
      )}

      {mode === 'friction' && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
          <Card title="ආනත තලය">
            <PlotCanvas
              xMin={-1}
              xMax={9}
              yMin={-2}
              yMax={6}
              height={260}
              draw={({ axes, line, arrow, text, point }) => {
                axes({ grid: false, labels: false });
                const t = Math.tan((angle * Math.PI) / 180);
                line([[0, 0], [7, 7 * t]], C.sky, 3);
                line([[0, 0], [7, 0]], 'rgba(226,232,240,0.4)', 1.5);
                point(3, 3 * t, C.ember, 6);
                arrow(3, 3 * t, 3 + 1.6, 3 * t - 1.6 * t, C.rose, 2);
                arrow(3, 3 * t, 3 - 1.2 * Math.cos((angle * Math.PI) / 180), 3 * t - 1.2 * Math.sin((angle * Math.PI) / 180), C.teal, 2);
                text(3.2, 3 * t - 1.6 * t, `mg sinθ=${nf(along, 1)}`, C.rose, 6, 12);
                text(3 - 1.2, 3 * t - 1.2 * Math.sin((angle * Math.PI) / 180), `F=${nf(maxFric, 1)}`, C.teal, -30, -8);
                text(4, 0.2, `θ=${angle}°`, '#fff', 0, 0);
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="ආනතිය θ" unit="°" value={angle} min={5} max={70} step={1} onChange={setAngle} digits={0} />
              <Slider label="ස්කන්ධය m" unit="kg" value={mass} min={1} max={20} step={1} onChange={setMass} digits={0} />
            </div>
          </Card>
          <Card title="ලිස්සා යයිද?">
            <Formula tex={`F_{\\max}=\\mu R=${mu}(${nf(normal, 1)})=${nf(maxFric, 1)}\\ \\text{N}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="තලය දිගේ බලය" value={nf(along, 2)} unit="N" tone="rose" />
              <Stat label="ප්‍රතික්‍රියාව R" value={nf(normal, 2)} unit="N" tone="teal" />
              <Stat label="සීමා ඝර්ෂණය" value={nf(maxFric, 2)} unit="N" tone="ember" />
              <Stat label="තත්ත්වය" value={slides ? 'ලිස්සා යයි' : 'සමතුලිත'} tone={slides ? 'rose' : 'teal'} />
            </div>
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
              <M tex={`\\tan\\alpha=\\mu\\ \\Rightarrow\\ \\alpha_{\\text{සීමා}}=${nf((Math.atan(mu) * 180) / Math.PI, 1)}^\\circ`} block />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              ඝර්ෂණය සැමවිටම චලිත ප්‍රවණතාවට ප්‍රතිවිරුද්ධයි; F ≤ μR බැවින් ඝර්ෂණය සෑම විටම μR නොවේ.
            </p>
          </Card>
        </div>
      )}

      {mode === 'com' && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
          <Card title="සංයුක්ත තහඩුව (ඉවත් කළ කොටස)">
            <PlotCanvas
              xMin={-1}
              xMax={side + 1}
              yMin={-1}
              yMax={side + 1}
              height={280}
              draw={({ axes, line, point, text }) => {
                axes({ grid: true, labels: false });
                line([[0, 0], [side, 0], [side, side], [0, side], [0, 0]], C.sky, 2.4);
                line([[0, 0], [cut, 0], [cut, cut], [0, cut], [0, 0]], C.rose, 1.8, [5, 4]);
                point(comX, comX, C.ember, 5);
                text(comX, comX, 'G', C.ember, 8, -8);
                text(side / 2, side + 0.4, `${side} × ${side}`, '#fff', -14, 0);
              }}
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="තහඩුවේ පැත්ත" value={side} min={3} max={10} step={0.5} onChange={setSide} />
              <Slider label="ඉවත් කළ කොටසේ පැත්ත" value={cut} min={0.5} max={side - 1} step={0.5} onChange={setCut} />
            </div>
          </Card>
          <Card title="ස්කන්ධ කේන්ද්‍රය">
            <Formula tex={`\\bar x=\\frac{${nf(A1, 1)}\\cdot${nf(side / 2, 2)}-${nf(A2, 1)}\\cdot${nf(cut / 2, 2)}}{${nf(A1 - A2, 1)}}=${nf(comX, 3)}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="මුළු වර්ගඵලය" value={nf(A1, 1)} />
              <Stat label="ඉවත් කළ" value={nf(A2, 1)} tone="rose" />
              <Stat label="G හි x" value={nf(comX, 3)} tone="ember" />
              <Stat label="G හි y" value={nf(comX, 3)} tone="ember" />
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
              ඉවත් කළ කොටස සෘණ ස්කන්ධයක් ලෙස ගන්න. සමමිතික අක්ෂයක් ඇත්නම් ස්කන්ධ කේන්ද්‍රය එම අක්ෂය මතම පිහිටයි.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
