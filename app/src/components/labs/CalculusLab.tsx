import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, RotateCcw, Layers, Info } from 'lucide-react';
import { PlotCanvas, C, clamp } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat, TipList } from '../ui';
import { M } from '../../lib/math';
import { d, integrate, roots, sample, nf } from '../../lib/mathUtils';

type FnDef = {
  id: string;
  label: string;
  tex: string;
  dtex: string;
  f: (x: number) => number;
  df: (x: number) => number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
};

const FUNCS: FnDef[] = [
  { id: 'quad', label: 'y = x² − 2x', tex: 'y=x^2-2x', dtex: "y'=2x-2", f: (x) => x * x - 2 * x, df: (x) => 2 * x - 2, xMin: -1.5, xMax: 4, yMin: -2.5, yMax: 5 },
  { id: 'cubic', label: 'y = x³ − 3x', tex: 'y=x^3-3x', dtex: "y'=3x^2-3", f: (x) => x ** 3 - 3 * x, df: (x) => 3 * x * x - 3, xMin: -2.4, xMax: 2.4, yMin: -3, yMax: 3 },
  { id: 'sin', label: 'y = sin x', tex: 'y=\\sin x', dtex: "y'=\\cos x", f: Math.sin, df: Math.cos, xMin: -Math.PI, xMax: 2 * Math.PI, yMin: -2.2, yMax: 2.2 },
  { id: 'exp', label: 'y = e^{x/2}', tex: 'y=e^{x/2}', dtex: "y'=\\tfrac12e^{x/2}", f: (x) => Math.exp(x / 2), df: (x) => 0.5 * Math.exp(x / 2), xMin: -2, xMax: 2, yMin: -1, yMax: 4 },
  { id: 'recip', label: 'y = 1/x', tex: 'y=\\frac{1}{x}', dtex: "y'=-\\frac{1}{x^2}", f: (x) => 1 / x, df: (x) => -1 / (x * x), xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
];

type Mode = 'tangent' | 'riemann' | 'area' | 'solid';

export default function CalculusLab({ onStudy }: { onStudy: () => void }) {
  const [fnId, setFnId] = useState('cubic');
  const fn = FUNCS.find((f) => f.id === fnId)!;
  const [a, setA] = useState(-1.4);
  const [b, setB] = useState(1.6);
  const [n, setN] = useState(8);
  const [mode, setMode] = useState<Mode>('tangent');
  const [showNormal, setShowNormal] = useState(true);
  const [spin, setSpin] = useState(true);

  const aC = clamp(a, fn.xMin + 0.05, fn.xMax - 0.05);
  const bC = clamp(b, fn.xMin + 0.05, fn.xMax - 0.05);
  const lo = Math.min(aC, bC);
  const hi = Math.max(aC, bC);

  const f = fn.f;
  const df = fn.df;
  const slope = df(aC);
  const yA = f(aC);
  const areaArea = integrate((x) => f(x) - gOf(x), lo, hi, 600);
  const riemann = useMemo(() => {
    const h = (hi - lo) / n;
    let s = 0;
    for (let i = 0; i < n; i++) s += f(lo + (i + 0.5) * h) * h;
    return s;
  }, [f, lo, hi, n]);
  const stationary = useMemo(() => roots((x) => d(f)(x), fn.xMin + 0.05, fn.xMax - 0.05), [f, fn.xMin, fn.xMax]);
  const volume = Math.PI * integrate((x) => f(x) * f(x), lo, hi, 800);

  const profile = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const N = 90;
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      pts.push(new THREE.Vector2(Math.max(0.001, Math.abs(f(x))), x));
    }
    return pts;
  }, [f, lo, hi]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={(m) => setMode(m)}
          options={[
            { id: 'tangent', label: 'ස්පර්ශක / ලම්බක' },
            { id: 'riemann', label: 'රීමාන් එකතුව' },
            { id: 'area', label: 'වක්‍ර අතර වර්ගඵලය' },
            { id: 'solid', label: 'භ්‍රමණ ඝනය (3D)' },
          ]}
        />
        <button onClick={onStudy} className="btn">
          <Info size={13} /> සිද්ධාන්ත සටහන
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        <Card
          title={
            <span>
              ප්‍රස්තාර ලැබ් <span className="font-serifSi text-[10px] italic text-teal">(Graph Lab)</span>
            </span>
          }
          right={
            <div className="flex gap-1">
              {FUNCS.map((x) => (
                <button
                  key={x.id}
                  onClick={() => setFnId(x.id)}
                  className={`rounded-md border px-1.5 py-1 font-mono text-[10px] transition ${
                    x.id === fnId ? 'border-ember/60 bg-ember/15 text-ember' : 'border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          }
        >
          {mode === 'solid' ? (
            <div className="relative h-[340px] overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <Canvas camera={{ position: [7, 5, 9], fov: 45 }} dpr={[1, 1.8]}>
                <color attach="background" args={['#070b14']} />
                <ambientLight intensity={0.55} />
                <directionalLight position={[6, 9, 6]} intensity={1.5} color="#ffe9c7" />
                <directionalLight position={[-8, -3, -6]} intensity={0.6} color="#2dd4bf" />
                <SolidMesh profile={profile} spin={spin} />
                <gridHelper args={[14, 14, '#1e293b', '#121a2b']} position={[0, -4.4, 0]} />
                <axesHelper args={[3]} />
              </Canvas>
              <div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[10px] text-slate-300">
                <M tex={`V=\\pi\\int_{${nf(lo, 2)}}^{${nf(hi, 2)}} [f(x)]^2\\,dx=${nf(volume, 2)}`} />
              </div>
              <button onClick={() => setSpin((s) => !s)} className="btn absolute right-2 top-2 p-1.5">
                {spin ? <RotateCcw size={13} /> : <Layers size={13} />}
              </button>
            </div>
          ) : (
            <PlotCanvas
              xMin={fn.xMin}
              xMax={fn.xMax}
              yMin={fn.yMin}
              yMax={fn.yMax}
              height={340}
              draw={({ ctx, axes, line, point, text, sx, sy }) => {
                axes();
                // shaded area between f and g
                if (mode === 'area') {
                  const N = 240;
                  ctx.save();
                  ctx.fillStyle = 'rgba(245,158,11,0.16)';
                  for (let i = 0; i < N; i++) {
                    const x1 = lo + ((hi - lo) * i) / N;
                    const x2 = lo + ((hi - lo) * (i + 1)) / N;
                    const top = Math.max(f(x1), gOf(x1));
                    const bot = Math.min(f(x1), gOf(x1));
                    ctx.fillRect(sx(x1), sy(top), Math.max(1, sx(x2) - sx(x1)), sy(bot) - sy(top));
                  }
                  ctx.restore();
                  sample(gOf, fn.xMin, fn.xMax, 400).forEach((seg) => line(seg, C.rose, 2));
                }
                // riemann rectangles
                if (mode === 'riemann') {
                  const h = (hi - lo) / n;
                  ctx.save();
                  ctx.lineWidth = 1;
                  for (let i = 0; i < n; i++) {
                    const x0 = lo + i * h;
                    const yv = f(x0 + h / 2);
                    const px = sx(x0);
                    const pw = sx(x0 + h) - sx(x0);
                    const ph = Math.abs(sy(yv) - sy(0));
                    ctx.fillStyle = i % 2 ? 'rgba(45,212,191,0.22)' : 'rgba(245,158,11,0.22)';
                    ctx.fillRect(px, sy(Math.max(0, yv)), pw, ph);
                    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                    ctx.strokeRect(px, sy(Math.max(0, yv)), pw, ph);
                  }
                  ctx.restore();
                }
                // curve
                sample(f, fn.xMin, fn.xMax, 700).forEach((seg) => line(seg, C.sky, 2.4));
                // stationary points
                stationary.forEach((x) => {
                  point(x, f(x), C.lime, 4);
                  text(x, f(x), `x=${nf(x, 2)}`, C.lime, 6, -8);
                });
                if (mode === 'tangent') {
                  const tl = (x: number) => yA + slope * (x - aC);
                  const nl = (x: number) => yA - (1 / (slope || 1e-6)) * (x - aC);
                  line(sample(tl, fn.xMin, fn.xMax, 300)[0] || [], C.ember, 2.2);
                  if (showNormal && Math.abs(slope) > 1e-3) line(sample(nl, fn.xMin, fn.xMax, 300)[0] || [], C.rose, 1.8, [5, 4]);
                  point(aC, yA, C.ember, 5.5);
                  text(aC, yA, `P(${nf(aC, 2)}, ${nf(yA, 2)})`, '#fff', 8, -10);
                }
                if (mode === 'area') {
                  text((lo + hi) / 2, Math.max(f((lo + hi) / 2), gOf((lo + hi) / 2)) + 0.35, `A = ${nf(areaArea, 2)}`, C.ember, 0, -6);
                }
              }}
            />
          )}

          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="x = a හි ස්පර්ශක ලක්ෂ්‍යය" en="tangent point" value={aC} min={fn.xMin + 0.05} max={fn.xMax - 0.05} step={0.01} onChange={setA} />
              <Slider label="පහළ සීමාව (a)" en="lower limit" value={lo} min={fn.xMin + 0.05} max={hi - 0.1} step={0.01} onChange={setA} />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Slider label="ඉහළ සීමාව (b)" en="upper limit" value={hi} min={lo + 0.1} max={fn.xMax - 0.05} step={0.01} onChange={setB} />
              <Slider label="කොටස් ගණන (n)" en="sub-intervals" value={n} min={2} max={40} step={1} onChange={setN} />
            </div>
            {mode === 'tangent' && (
              <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-400">
                <input type="checkbox" checked={showNormal} onChange={(e) => setShowNormal(e.target.checked)} className="accent-ember" />
                ලම්බක රේඛාව ද පෙන්වන්න <span className="font-serifSi italic text-teal">(normal)</span>
              </label>
            )}
          </div>
        </Card>

        <div className="space-y-3">
          <Card title={<span>විශ්ලේෂණය <span className="font-serifSi text-[10px] italic text-teal">(Analysis)</span></span>}>
            <div className="space-y-2">
              <Formula tex={fn.tex + ',\\qquad ' + fn.dtex} />
              <div className="grid grid-cols-2 gap-2">
                <Stat label={<span>x = a හි අනුක්‍රමණය</span>} value={nf(slope, 3)} tone="ember" />
                <Stat label={<span>f(a) අගය</span>} value={nf(yA, 3)} />
                <Stat label={<span>ස්ථාවර ලක්ෂ්‍ය</span>} value={stationary.length ? stationary.map((s) => nf(s, 2)).join(', ') : 'නැත'} tone="teal" />
                <Stat label={<span>විස්තාරය (f′ හි වෙනස)</span>} value={nf(Math.abs(df(aC)), 3)} />
              </div>
              {mode === 'tangent' && (
                <div className="rounded-lg border border-ember/25 bg-ember/[0.07] px-2.5 py-2 font-mono text-[11.5px] leading-relaxed text-ember">
                  <M tex={`\\text{ස්පර්ශකය: } y=${nf(yA, 2)}+${nf(slope, 2)}(x-${nf(aC, 2)})`} block />
                </div>
              )}
              {mode === 'riemann' && (
                <div className="space-y-1 text-[11.5px] text-slate-300">
                  <div className="flex justify-between">
                    <span>රීමාන් එකතුව (මධ්‍ය ලක්ෂ්‍ය)</span>
                    <span className="num text-teal">{nf(riemann, 3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>නිශ්චිත අනුකලය</span>
                    <span className="num text-ember">{nf(integrate(f, lo, hi, 800), 3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>දෝෂය</span>
                    <span className="num text-rose-400">{nf(Math.abs(riemann - integrate(f, lo, hi, 800)), 4)}</span>
                  </div>
                </div>
              )}
              {mode === 'area' && (
                <div className="rounded-lg border border-ember/25 bg-ember/[0.07] px-2.5 py-2 text-[11.5px] text-ember">
                  <M tex={`A=\\int_{${nf(lo, 2)}}^{${nf(hi, 2)}}\\left(f(x)-g(x)\\right)dx=${nf(areaArea, 3)}`} block />
                </div>
              )}
              {mode === 'solid' && (
                <div className="rounded-lg border border-ember/25 bg-ember/[0.07] px-2.5 py-2 text-[11.5px] text-ember">
                  <M tex={`V=\\pi\\int_{${nf(lo, 2)}}^{${nf(hi, 2)}}\\left[${fn.tex.replace('y=', '')}\\right]^2dx=${nf(volume, 2)}`} block />
                </div>
              )}
              <button onClick={() => { setA(-1); setB(1.5); setN(10); }} className="btn w-full">
                <RotateCcw size={12} /> නැවත සකසන්න
              </button>
            </div>
          </Card>

          <Card title={<span className="flex items-center gap-1.5"><Box size={13} /> A/L උපදෙස්</span>}>
            <TipList items={[
              "ස්පර්ශකයේ අනුක්‍රමණය $f'(a)$; ලම්බකයේ $-1/f'(a)$.",
              "$f'(x)=0$ ⇒ ස්ථාවර ලක්ෂ්‍ය; $f''$ ලකුණින් ස්වභාවය තීරණය කරන්න.",
              "රීමාන් එකතුව $n\\to\\infty$ විට නිශ්චිත අනුකලයට ළඟා වේ.",
              "වර්ගඵලය සඳහා වක්‍රය අක්ෂය හරහා ගියොත් කොටස් කරන්න.",
              "ඝනය සඳහා $\\pi\\int y^2dx$ — $\\pi$ අමතක නොකරන්න.",
            ]} />
          </Card>
        </div>
      </div>
    </div>
  );
}

function gOf(x: number) {
  return 0.35 * x * x - 1.2;
}

function SolidMesh({ profile, spin }: { profile: THREE.Vector2[]; spin: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.LatheGeometry(profile, 72), [profile]);
  useFrame((_, dt) => {
    if (spin && ref.current) ref.current.rotation.y += dt * 0.35;
  });
  return (
    <group ref={ref} position={[0, -2, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color="#f59e0b" metalness={0.35} roughness={0.32} side={THREE.DoubleSide} transparent opacity={0.86} />
      </mesh>
      <mesh geometry={geo} scale={1.004}>
        <meshBasicMaterial color="#fde68a" wireframe transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

