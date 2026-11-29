import { useState } from 'react';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

const fact = (n: number) => {
  let v = 1;
  for (let i = 2; i <= n; i++) v *= i;
  return v;
};
const nPr = (n: number, r: number) => (r > n ? 0 : fact(n) / fact(n - r));
const nCr = (n: number, r: number) => (r > n ? 0 : fact(n) / (fact(r) * fact(n - r)));

export default function DiscreteLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<'matrix' | 'count'>('matrix');
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [d, setD] = useState(3);
  const [n, setN] = useState(7);
  const [r, setR] = useState(3);

  const det = a * d - b * c;
  const singular = Math.abs(det) < 1e-9;
  const inv = singular ? null : [d / det, -b / det, -c / det, a / det];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'matrix', label: 'න්‍යාස' },
            { id: 'count', label: 'ගණන් කිරීම' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      {mode === 'matrix' ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Card title="න්‍යාසය A හා එහි පරිවර්තනය">
            <svg viewBox="0 0 320 260" className="w-full rounded-xl border border-white/10 bg-black/30" role="img" aria-label="න්‍යාස පරිවර්තනය">
              {Array.from({ length: 11 }).map((_, i) => (
                <g key={i} stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                  <line x1={40 + i * 24} y1={20} x2={40 + i * 24} y2={240} />
                  <line x1={40} y1={220 - i * 20} x2={280} y2={220 - i * 20} />
                </g>
              ))}
              <line x1={40} y1={130} x2={280} y2={130} stroke="rgba(255,255,255,0.4)" />
              <line x1={160} y1={20} x2={160} y2={240} stroke="rgba(255,255,255,0.4)" />
              {/* unit square transformed */}
              <polygon
                points={`160,130 ${160 + a * 40},${130 - b * 40} ${160 + (a + c) * 40},${130 - (b + d) * 40} ${160 + c * 40},${130 - d * 40}`}
                fill="rgba(245,158,11,0.25)"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <polygon points="160,130 200,130 200,90 160,90" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeDasharray="4 3" />
              <text x="12" y="20" fill="rgba(226,232,240,0.6)" fontSize="10">e₂</text>
              <text x="284" y="134" fill="rgba(226,232,240,0.6)" fontSize="10">e₁</text>
            </svg>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} />
              <Slider label="b" value={b} min={-3} max={3} step={0.5} onChange={setB} />
              <Slider label="c" value={c} min={-3} max={3} step={0.5} onChange={setC} />
              <Slider label="d" value={d} min={-3} max={3} step={0.5} onChange={setD} />
            </div>
          </Card>

          <Card title="නිර්ණායකය හා ප්‍රතිලෝමය">
            <Formula tex={`A=\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix},\\quad \\det A=${nf(det, 2)}`} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="det A" value={nf(det, 2)} tone={singular ? 'rose' : 'teal'} />
              <Stat label="වර්ගඵල පරිමාණය" value={nf(Math.abs(det), 2)} tone="ember" />
              <Stat label="න්‍යාසය" value={singular ? 'ඒකීය' : 'නියම' } tone={singular ? 'rose' : 'default'} />
              <Stat label="ප්‍රතිලෝමය" value={singular ? 'නැත' : 'ඇත'} />
            </div>
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[12px] text-slate-200">
              {inv ? (
                <M tex={`A^{-1}=\\frac{1}{${nf(det, 2)}}\\begin{pmatrix}${nf(d, 2)}&${nf(-b, 2)}\\\\${nf(-c, 2)}&${nf(a, 2)}\\end{pmatrix}`} block />
              ) : (
                <span className="text-rose-300">det A = 0 ⇒ ප්‍රතිලෝමය නොපවතී (ඒකීය න්‍යාසය).</span>
              )}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              පරිවර්තනයේ වර්ගඵල පරිමාණ සාධකය |det A|. det A = 0 නම් තලය රේඛාවක් හෝ ලක්ෂ්‍යයක් මතට තලෝකරණය වේ.
            </p>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Card title="ක්‍රමාවලෝකන / සංයෝජන">
            <Formula tex={`{}^nP_r=\\frac{n!}{(n-r)!}=${nPr(n, r).toLocaleString()},\\qquad \\binom nr=\\frac{n!}{r!(n-r)!}=${nCr(n, r).toLocaleString()}`} />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="n (මුළු අයිතම)" value={n} min={1} max={12} step={1} onChange={setN} digits={0} />
              <Slider label="r (තෝරන ගණන)" value={r} min={0} max={n} step={1} onChange={setR} digits={0} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="n!" value={fact(n).toLocaleString()} />
              <Stat label="nPr" value={nPr(n, r).toLocaleString()} tone="ember" />
              <Stat label="nCr" value={nCr(n, r).toLocaleString()} tone="teal" />
              <Stat label="nCr = nC(n−r)" value={nCr(n, r) === nCr(n, n - r) ? 'සත්‍ය' : '—'} />
            </div>
          </Card>
          <Card title="කවදාද කුමක්ද?">
            <ul className="space-y-2 text-[12px] leading-relaxed text-slate-300">
              <li>
                <strong className="text-ember">ක්‍රමාවලෝකනය:</strong> අනුපිළිවෙල වැදගත් (මුරයක්, අංක, සැකසුම්).
              </li>
              <li>
                <strong className="text-teal">සංයෝජනය:</strong> අනුපිළිවෙල වැදගත් නැත (කමිටුවක්, තේරීමක්).
              </li>
              <li>
                <strong>පුනරාවර්ත වස්තු:</strong> n!/(n₁!n₂!⋯) — එකම අකුරු සහිත වචන සඳහා.
              </li>
              <li>
                <strong>වෘත්තාකාර:</strong> $(n-1)!$ — මුදු මේසයක් වටා.
              </li>
            </ul>
            <div className="mt-2 rounded-lg border border-rose-400/20 bg-rose-500/[0.07] px-2.5 py-2 text-[11.5px] text-rose-100/80">
              “අවම වශයෙන් එක්” වැනි ගැටලුවලදී පරිපූරකය ගණනය කර මුළු ගණනින් අඩු කිරීම බොහෝ විට ලේසියි.
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
