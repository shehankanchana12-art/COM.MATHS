import { useState } from 'react';
import { Info, Move, Eye, EyeOff } from 'lucide-react';
import { PlotCanvas, C, clamp } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat, TipList } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Kind = 'circle' | 'parabola' | 'ellipse' | 'hyperbola';

export default function ConicsLab({ onStudy }: { onStudy: () => void }) {
  const [kind, setKind] = useState<Kind>('ellipse');
  const [a, setA] = useState(4);
  const [b, setB] = useState(2.4);
  const [showAux, setShowAux] = useState(true);
  const [showFocus, setShowFocus] = useState(true);

  const e =
    kind === 'circle' ? 0 : kind === 'parabola' ? 1 : kind === 'ellipse' ? Math.sqrt(Math.max(0, 1 - (b * b) / (a * a))) : Math.sqrt(1 + (b * b) / (a * a));

  const eq =
    kind === 'circle'
      ? `(x-h)^2+(y-k)^2=${nf(a, 2)}^2`
      : kind === 'parabola'
        ? `y^2=4(${nf(a, 2)})x`
        : kind === 'ellipse'
          ? `\\frac{x^2}{${nf(a, 2)}^2}+\\frac{y^2}{${nf(b, 2)}^2}=1`
          : `\\frac{x^2}{${nf(a, 2)}^2}-\\frac{y^2}{${nf(b, 2)}^2}=1`;

  const curve = (t: number): [number, number] => {
    switch (kind) {
      case 'circle':
        return [a * Math.cos(t), a * Math.sin(t)];
      case 'parabola':
        return [a * t * t, 2 * a * t];
      case 'ellipse':
        return [a * Math.cos(t), b * Math.sin(t)];
      case 'hyperbola':
        return [a * Math.cosh(t), b * Math.sinh(t)];
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={kind}
          onChange={setKind}
          options={[
            { id: 'circle', label: 'වෘත්තය · Circle' },
            { id: 'parabola', label: 'පරාවලය · Parabola' },
            { id: 'ellipse', label: 'ඕවලාකාරය · Ellipse' },
            { id: 'hyperbola', label: 'අධිවලය · Hyperbola' },
          ]}
        />
        <div className="flex gap-1">
          <button onClick={() => setShowFocus((v) => !v)} className={`btn ${showFocus ? 'btn-on' : ''}`}>
            {showFocus ? <Eye size={12} /> : <EyeOff size={12} />} නාභි/නියාමක
          </button>
          <button onClick={onStudy} className="btn">
            <Info size={13} /> සිද්ධාන්ත
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.55fr_1fr]">
        <Card
          title={<span>ඛණ්ඩාංක තලය <span className="font-serifSi text-[10px] italic text-teal">(Cartesian plane)</span></span>}
          right={<span className="chip"><Move size={10} /> ලක්ෂ්‍යය අදින්න</span>}
        >
          <PlotCanvas
            xMin={-8}
            xMax={8}
            yMin={-5}
            yMax={5}
            height={360}
            draw={({ axes, line, point, text, sx, sy, label }) => {
              axes();
              if (showAux) {
                // auxiliary rectangle / guides
                const guides: [number, number][][] = [];
                if (kind === 'ellipse') {
                  guides.push([[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]]);
                }
                if (kind === 'hyperbola') {
                  guides.push([[-a, -b], [a, b]], [[-a, b], [a, -b]]);
                }
                guides.forEach((g) => line(g, 'rgba(56,189,248,0.35)', 1, [5, 4]));
                if (kind === 'ellipse' || kind === 'hyperbola') {
                  line([[a, 0], [a, b]], C.violet, 1.2, [3, 3]);
                  label(`a=${nf(a, 2)}`, sx(a / 2), sy(0) + 14, C.violet);
                  label(`b=${nf(b, 2)}`, sx(a) + 4, sy(b / 2), C.violet);
                }
              }
              // main curve
              const pts: [number, number][] = [];
              const range = kind === 'hyperbola' ? [-1.7, 1.7] : [-Math.PI, Math.PI];
              const N = 320;
              for (let i = 0; i <= N; i++) {
                const t = range[0] + ((range[1] - range[0]) * i) / N;
                const p = curve(t);
                if (Math.abs(p[0]) < 40 && Math.abs(p[1]) < 40) pts.push(p);
              }
              if (kind === 'hyperbola') {
                line(pts, C.ember, 2.4);
                line(pts.map(([x, y]) => [-x, y] as [number, number]), C.ember, 2.4);
              } else {
                line(pts, C.ember, 2.4);
              }

              if (showFocus) {
                if (kind === 'parabola') {
                  line([[0, -5], [0, 5]], 'rgba(45,212,191,0.5)', 1.2, [4, 4]);
                  line([[-a, -5], [-a, 5]], C.rose, 1.4, [6, 4]);
                  point(a, 0, C.teal, 4.5);
                  text(a, 0, `S(${nf(a, 2)},0)`, C.teal, 6, -8);
                  label('x = −a (නියාමකය)', sx(-a) + 6, sy(4.2), C.rose);
                }
                if (kind === 'ellipse') {
                  const ae = a * e;
                  point(ae, 0, C.teal, 4.5);
                  point(-ae, 0, C.teal, 4.5);
                  text(ae, 0, `S(${nf(ae, 2)},0)`, C.teal, 6, 14);
                  line([[a / e, -5], [a / e, 5]], C.rose, 1.3, [5, 4]);
                  line([[-a / e, -5], [-a / e, 5]], C.rose, 1.3, [5, 4]);
                  label(`x = ±a/e = ±${nf(a / e, 2)}`, sx(a / e) - 90, sy(4.4), C.rose);
                }
                if (kind === 'hyperbola') {
                  const ae = a * e;
                  point(ae, 0, C.teal, 4.5);
                  point(-ae, 0, C.teal, 4.5);
                  text(ae, 0, `S(${nf(ae, 2)},0)`, C.teal, 6, -8);
                }
                if (kind === 'circle') {
                  point(0, 0, C.teal, 4.5);
                  text(0, 0, 'C(0,0)', C.teal, 6, -8);
                }
              }
              // draggable parameter handle
              const hx = kind === 'parabola' ? a : a;
              const hy = kind === 'ellipse' || kind === 'hyperbola' ? b : 0;
              if (hy !== 0) {
                line([[hx, 0], [hx, hy], [0, hy]], 'rgba(255,255,255,0.25)', 1, [2, 3]);
                ctxHandle(point, hx, hy);
              }
            }}
            onDrag={(x, y) => {
              const nx = clamp(Math.abs(x), 0.5, 7.5);
              setA(nx);
              if (kind === 'ellipse' || kind === 'hyperbola') setB(clamp(Math.abs(y), 0.3, 4.6));
            }}
            cursor="grab"
          />

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Slider label={kind === 'circle' ? 'අරය (r)' : 'අර්ධ ප්‍රධාන අක්ෂය (a)'} en={kind === 'circle' ? 'radius' : 'semi-major'} value={a} min={0.5} max={7.5} step={0.05} onChange={setA} />
            {(kind === 'ellipse' || kind === 'hyperbola') && (
              <Slider label="අර්ධ අනු-අක්ෂය (b)" en="semi-minor" value={b} min={0.3} max={4.6} step={0.05} onChange={setB} />
            )}
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-400">
              <input type="checkbox" checked={showAux} onChange={(e) => setShowAux(e.target.checked)} className="accent-ember" /> සහායක රේඛා
            </label>
          </div>
        </Card>

        <div className="space-y-3">
          <Card title={<span>සමීකරණය හා ගුණ <span className="font-serifSi text-[10px] italic text-teal">(Equation & properties)</span></span>}>
            <div className="space-y-2">
              <Formula tex={eq} />
              <div className="grid grid-cols-2 gap-2">
                <Stat label={<span>උත්කේන්ද්‍රතාව e</span>} value={kind === 'circle' ? '0' : kind === 'parabola' ? '1' : nf(e, 3)} tone="ember" />
                <Stat label={<span>latus rectum</span>} value={kind === 'parabola' ? nf(4 * a, 2) : kind === 'circle' ? nf(2 * a, 2) : nf((2 * b * b) / a, 2)} tone="teal" />
                <Stat label={<span>නාභි</span>} value={kind === 'circle' ? 'මධ්‍යයේ' : kind === 'parabola' ? `(${nf(a, 1)}, 0)` : `(±${nf(a * e, 2)}, 0)`} />
                <Stat label={<span>නියාමක</span>} value={kind === 'parabola' ? `x = ${nf(-a, 2)}` : kind === 'ellipse' ? `x = ±${nf(a / e, 2)}` : kind === 'hyperbola' ? `x = ±${nf(a / e, 2)}` : '—'} />
              </div>
              {kind === 'ellipse' && (
                <div className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11px] text-slate-400">
                  <M tex={`e^2=1-\\frac{b^2}{a^2}=1-\\frac{${nf(b * b, 2)}}{${nf(a * a, 2)}}=${nf(e * e, 3)}`} block />
                </div>
              )}
              {kind === 'hyperbola' && (
                <div className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11px] text-slate-400">
                  <M tex={`\\text{අනුවලම්බ: } y=\\pm\\frac{b}{a}x=\\pm${nf(b / a, 2)}x`} block />
                </div>
              )}
            </div>
          </Card>
          <Card title="A/L උපදෙස්">
            <TipList items={[
              "ඕවලාකාරයේ $b^2=a^2(1-e^2)$ — $a$ සැමවිටම විශාලතම අර්ධ අක්ෂයයි.",
              "පරාවලයේ නාභිය $(a,0)$, නියාමකය $x=-a$; ශීර්ෂය මූලයේ.",
              "අධිවලයේ $e>1$; ඕවලාකාරයේ $0&lt;e&lt;1$.",
              "ස්පර්ශක කොන්දේසිය: වෘත්තයට $c^2=a^2(1+m^2)$.",
            ]} />
          </Card>
        </div>
      </div>
    </div>
  );
}

function ctxHandle(point: (x: number, y: number, color: string, r?: number) => void, x: number, y: number) {
  point(x, y, '#fff', 6);
  point(x, y, C.ember, 3.6);
}
