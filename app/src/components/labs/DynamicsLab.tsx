import { useState } from 'react';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'pulley' | 'energy' | 'power';

export default function DynamicsLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('pulley');
  const [m1, setM1] = useState(3);
  const [m2, setM2] = useState(5);
  const [mass, setMass] = useState(2);
  const [height, setHeight] = useState(5);
  const [friction, setFriction] = useState(false);
  const [mu, setMu] = useState(0.2);
  const [force, setForce] = useState(300);
  const [speed, setSpeed] = useState(12);

  const g = 10;
  const a = ((m2 - m1) * g) / (m1 + m2);
  const T = (2 * m1 * m2 * g) / (m1 + m2);

  const wFriction = friction ? mu * mass * g * height : 0;
  const vBottom = Math.sqrt(Math.max(0, (2 * (mass * g * height - wFriction)) / mass));
  const ke = 0.5 * mass * vBottom * vBottom;
  const power = force * speed;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'pulley', label: 'කපි පද්ධතිය' },
            { id: 'energy', label: 'ශක්තිය' },
            { id: 'power', label: 'බලය' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.25fr_1fr]">
        <Card title={mode === 'power' ? 'බලය P = Fv' : mode === 'energy' ? 'බලය-ශක්තිය' : 'ස්කන්ධ දෙකක් කපියක් හරහා'}>
          <svg viewBox="0 0 320 280" className="w-full rounded-xl border border-white/10 bg-black/30" role="img" aria-label="බල රූප සටහන">
            {mode === 'pulley' && (
              <>
                <line x1="40" y1="40" x2="280" y2="40" stroke="rgba(226,232,240,0.4)" />
                <circle cx="160" cy="40" r="18" fill="none" stroke="#38bdf8" strokeWidth="3" />
                <line x1="142" y1="42" x2="142" y2="110" stroke="#f59e0b" strokeWidth="2" />
                <rect x="112" y="110" width="60" height="46" rx="6" fill="rgba(245,158,11,0.25)" stroke="#f59e0b" strokeWidth="2" />
                <text x="132" y="140" fill="#fde68a" fontSize="12" fontFamily="JetBrains Mono">m₁={m1}</text>
                <line x1="160" y1="40" x2="160" y2="150" stroke="#2dd4bf" strokeWidth="2" />
                <rect x="130" y="150" width="60" height="60" rx="6" fill="rgba(45,212,191,0.22)" stroke="#2dd4bf" strokeWidth="2" />
                <text x="150" y="186" fill="#99f6e4" fontSize="12" fontFamily="JetBrains Mono">m₂={m2}</text>
                <text x="20" y="260" fill="rgba(226,232,240,0.7)" fontSize="11" fontFamily="JetBrains Mono">a={nf(a, 2)} m/s²  T={nf(T, 1)} N</text>
              </>
            )}
            {mode === 'energy' && (
              <>
                <rect x="90" y="40" width="9" height={height * 26 + 40} rx="4" fill="rgba(45,212,191,0.15)" stroke="#2dd4bf" />
                <rect x="180" y="40" width="9" height={height * 26 + 40} rx="4" fill="rgba(45,212,251,0.1)" stroke="#38bdf8" opacity="0.6" />
                <text x="60" y="250" fill="rgba(226,232,240,0.7)" fontSize="11" fontFamily="JetBrains Mono">h={height} m</text>
                <text x="150" y="250" fill="rgba(226,232,240,0.7)" fontSize="11" fontFamily="JetBrains Mono">v={nf(vBottom, 2)} m/s</text>
              </>
            )}
            {mode === 'power' && (
              <>
                <rect x="60" y="120" width="90" height="44" rx="6" fill="rgba(245,158,11,0.2)" stroke="#f59e0b" strokeWidth="2" />
                <text x="78" y="148" fill="#fde68a" fontSize="12" fontFamily="JetBrains Mono">F={force} N</text>
                <line x1="150" y1="142" x2="250" y2="142" stroke="#e2e8f0" strokeWidth="2" />
                <text x="180" y="132" fill="rgba(226,232,240,0.7)" fontSize="11" fontFamily="JetBrains Mono">v={speed} m/s</text>
                <text x="60" y="220" fill="rgba(226,232,240,0.8)" fontSize="12" fontFamily="JetBrains Mono">P = {nf(power / 1000, 2)} kW</text>
              </>
            )}
          </svg>

          {mode === 'pulley' && (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="m₁" unit="kg" value={m1} min={1} max={10} step={0.5} onChange={setM1} />
              <Slider label="m₂" unit="kg" value={m2} min={1} max={10} step={0.5} onChange={setM2} />
            </div>
          )}
          {mode === 'energy' && (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="ස්කන්ධය m" unit="kg" value={mass} min={0.5} max={10} step={0.5} onChange={setMass} />
              <Slider label="උස h" unit="m" value={height} min={1} max={10} step={0.5} onChange={setHeight} />
              <Slider label="ඝර්ෂණ සංගුණකය μ" value={mu} min={0} max={0.6} step={0.05} onChange={setMu} />
              <label className="flex items-center gap-2 text-[11.5px] text-slate-400">
                <input type="checkbox" checked={friction} onChange={(e) => setFriction(e.target.checked)} className="accent-ember" />
                ඝර්ෂණය සලකන්න
              </label>
            </div>
          )}
          {mode === 'power' && (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="ට්‍රැක්ටිව් බලය F" unit="N" value={force} min={50} max={1000} step={25} onChange={setForce} digits={0} />
              <Slider label="ප්‍රවේගය v" unit="m/s" value={speed} min={1} max={40} step={1} onChange={setSpeed} digits={0} />
            </div>
          )}
        </Card>

        <Card title="විශ්ලේෂණය">
          {mode === 'pulley' && (
            <>
              <Formula tex={`a=\\frac{(m_2-m_1)g}{m_1+m_2}=${nf(a, 3)}\\ \\text{m/s}^2`} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="ත්වරණය" value={nf(a, 3)} unit="m/s²" tone="ember" />
                <Stat label="ආතතිය T" value={nf(T, 2)} unit="N" tone="teal" />
                <Stat label="m₁ මත බලය" value={nf(m1 * g, 1)} unit="N" />
                <Stat label="m₂ මත බලය" value={nf(m2 * g, 1)} unit="N" />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                m₁ = m₂ නම් a = 0, T = mg. සෑම වස්තුවකටම වෙන් වෙන්ව $F=ma$ ලියා සමීකරණ දෙක විසඳන්න.
              </p>
            </>
          )}
          {mode === 'energy' && (
            <>
              <Formula tex={`mgh-\\mu mg h=\\tfrac12mv^2`} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="අවස්ථිති ශක්තිය" value={nf(mass * g * height, 1)} unit="J" tone="ember" />
                <Stat label="ඝර්ෂණ කාර්යය" value={nf(wFriction, 1)} unit="J" tone="rose" />
                <Stat label="පහළ ප්‍රවේගය" value={nf(vBottom, 2)} unit="m/s" tone="teal" />
                <Stat label="චාලක ශක්තිය" value={nf(ke, 1)} unit="J" />
              </div>
              <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2">
                <M tex={`E_p=${nf(mass * g * height, 0)}\\ \\text{J},\\quad E_k=${nf(ke, 0)}\\ \\text{J}`} block />
              </div>
            </>
          )}
          {mode === 'power' && (
            <>
              <Formula tex={`P=Fv=${force}(${speed})=${nf(power, 0)}\\ \\text{W}`} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="බලය" value={nf(power / 1000, 2)} unit="kW" tone="ember" />
                <Stat label="එක් තත්පරයක කාර්යය" value={nf(power, 0)} unit="J" />
                <Stat label="වේගය km/h" value={nf(speed * 3.6, 1)} unit="km/h" />
                <Stat label="උපරිම ප්‍රවේගය (F=1 kN)" value={nf(power / 1000, 2)} unit="m/s" tone="teal" />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                $P=Fv$ හි $v$ m/s විය යුතුය. වාහනයක උපරිම වේගය ලැබෙන්නේ ඇදුම් බලය ප්‍රතිරෝධයට සමාන වන විටය.
              </p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
