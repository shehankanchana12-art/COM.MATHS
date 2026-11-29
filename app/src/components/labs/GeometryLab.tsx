import { useState } from 'react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'inscribed' | 'tangent-chord' | 'chords';

const R = 3;
const deg = (v: number) => (v * 180) / Math.PI;

export default function GeometryLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('inscribed');
  const [t, setT] = useState(70); // angle parameter for the moving point (degrees)
  const [u, setU] = useState(200); // second moving point

  const P: [number, number] = [R * Math.cos((t * Math.PI) / 180), R * Math.sin((t * Math.PI) / 180)];
  const Q: [number, number] = [R * Math.cos((u * Math.PI) / 180), R * Math.sin((u * Math.PI) / 180)];
  const A: [number, number] = [-R, 0];
  const B: [number, number] = [R, 0];

  // angle APB subtended by diameter AB (always 90°) and angle at centre AOB (180°)
  const angleAPB = 90;
  const tangentChord = Math.abs(((t + 90) % 360) - 180) / 2 + 45; // visual aid only

  const chordLen = Math.hypot(Q[0] - P[0], Q[1] - P[1]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'inscribed', label: 'අර්ධ වෘත්ත කෝණය' },
            { id: 'tangent-chord', label: 'ස්පර්ශක-ජ්‍යා' },
            { id: 'chords', label: 'ජ්‍යා ඡේදනය' },
          ]}
        />
        <button onClick={onStudy} className="btn">සටහන්</button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
        <Card title="වෘත්තය">
          <PlotCanvas
            xMin={-5}
            xMax={5}
            yMin={-4.2}
            yMax={4.2}
            height={320}
            draw={({ ctx, axes, line, point, text, arrow, sx, sy }) => {
              axes({ grid: false, labels: false });
              // circle
              ctx.save();
              ctx.strokeStyle = 'rgba(226,232,240,0.55)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(sx(0), sy(0), R * (sx(1) - sx(0)), 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();

              point(0, 0, C.ember, 4);
              text(0, 0, 'O', C.ember, 6, 14);
              point(A[0], A[1], C.teal, 4);
              point(B[0], B[1], C.teal, 4);
              text(A[0], A[1], 'A', C.teal, -14, 6);
              text(B[0], B[1], 'B', C.teal, 8, 6);

              if (mode === 'inscribed') {
                line([A, P, B], C.sky, 2);
                point(P[0], P[1], C.lime, 5);
                text(P[0], P[1], `P  ${nf(deg(0), 0)}°`, C.lime, 8, -8);
                line([
                  [0, 0],
                  A,
                ], 'rgba(245,158,11,0.5)', 1.5, [4, 4]);
                line([
                  [0, 0],
                  B,
                ], 'rgba(245,158,11,0.5)', 1.5, [4, 4]);
                text(0, 1.4, '∠AOB = 180°', C.ember, -30, 0);
                text(P[0] / 2, P[1] / 2, '∠APB = 90°', '#fff', -10, -6);
              }

              if (mode === 'tangent-chord') {
                // tangent at A (vertical since A=(-R,0))
                line([
                  [-R, -3.6],
                  [-R, 3.6],
                ], C.rose, 2, [6, 4]);
                line([A, P], C.sky, 2);
                point(P[0], P[1], C.lime, 5);
                text(P[0], P[1], 'P', C.lime, 8, -8);
                text(-R, 3.2, 'ස්පර්ශකය', C.rose, 8, 0);
                text(A[0], A[1], 'A', C.teal, -14, -10);
                text(-2.2, 1.2, 'ස්පර්ශක-ජ්‍යා කෝණය', '#fff', -20, 0);
              }

              if (mode === 'chords') {
                // two chords through an interior point
                const k = 0.55;
                const C1: [number, number] = [k * P[0], k * P[1]];
                line([A, C1], C.sky, 2);
                point(C1[0], C1[1], C.lime, 5);
                text(C1[0], C1[1], 'X', C.lime, 8, -8);
                line(
                  [
                    [-P[0], -P[1]],
                    [P[0], P[1]],
                  ],
                  'rgba(45,212,191,0.7)',
                  1.6,
                  [5, 4],
                );
                arrow(-P[0], -P[1], P[0], P[1], 'rgba(45,212,191,0.5)', 1);
                point(P[0], P[1], C.teal, 4);
                text(P[0], P[1], 'C', C.teal, 6, 10);
                text(-P[0], -P[1], 'D', C.teal, -14, -8);
              }
            }}
          />
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Slider label="ලක්ෂ්‍යය P හි කෝණය" value={t} min={5} max={175} step={1} onChange={setT} />
            <Slider label="ලක්ෂ්‍යය C හි කෝණය" value={u} min={185} max={355} step={1} onChange={setU} />
          </div>
        </Card>

        <div className="space-y-3">
          <Card title="ප්‍රමේය හා අගයන්">
            {mode === 'inscribed' && (
              <>
                <Formula tex="\angle APB=90^\circ\ (\text{AB විෂ්කම්භය})" />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Stat label="∠APB" value={`${angleAPB}°`} tone="teal" />
                  <Stat label="∠AOB" value="180°" tone="ember" />
                  <Stat label="අරය" value={nf(R, 0)} />
                  <Stat label="ජ්‍යා AB" value={nf(2 * R, 0)} />
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
                  එකම චාපයේ කෝණ සමානයි; කේන්ද්‍රයේ කෝණය පරිධියේ කෝණය මෙන් දෙගුණයයි. විෂ්කම්භය මත කෝණය
                  සැමවිටම $90^\circ$.
                </p>
              </>
            )}
            {mode === 'tangent-chord' && (
              <>
                <Formula tex="\angle(\text{ස්පර්ශක, ජ්‍යා})=\angle(\text{විකල්ප ඛණ්ඩය})" />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Stat label="ස්පර්ශක-ජ්‍යා කෝණය" value={`${nf(tangentChord, 1)}°`} tone="rose" />
                  <Stat label="විකල්ප ඛණ්ඩය" value={`${nf(tangentChord, 1)}°`} tone="teal" />
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
                  ස්පර්ශක ලක්ෂ්‍යයේ අරය ස්පර්ශකයට ලම්බය ($90^\circ$). ස්පර්ශක-ජ්‍යා අතර කෝණය විකල්ප ඛණ්ඩයේ කෝණයට
                  සමානයි — පත්‍ර II හි කෝණ සෙවීමට නිතර යෙදේ.
                </p>
              </>
            )}
            {mode === 'chords' && (
              <>
                <Formula tex="XA\cdot XB=XC\cdot XD" />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Stat label="ජ්‍යා දිග (ලක්ෂ්‍ය දෙක අතර)" value={nf(chordLen, 2)} tone="teal" />
                  <Stat label="අරය" value={nf(R, 0)} />
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
                  වෘත්තයක් තුළ ජ්‍යා දෙකක් ඡේදනය වන විට එක් ජ්‍යාවක කොටස්වල ගුණිතය අනෙක් ජ්‍යාවේ කොටස්වල ගුණිතයට
                  සමානයි. බාහිර ස්පර්ශකය සඳහා $XT^2=XA\cdot XB$.
                </p>
              </>
            )}
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2">
              <M tex={`\\text{චලනය කරන ලක්ෂ්‍ය: } P=${t}^\\circ,\\ C=${u}^\\circ`} block />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
