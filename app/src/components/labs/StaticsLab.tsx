import { useState } from 'react';
import { Info, Zap, ZapOff, ArrowDownToLine } from 'lucide-react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat, TipList } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Scene = 'incline' | 'ladder' | 'pulley';
const G = 9.8;

export default function StaticsLab({ onStudy }: { onStudy: () => void }) {
  const [scene, setScene] = useState<Scene>('incline');
  const [explode, setExplode] = useState(true);

  // incline
  const [m, setM] = useState(4);
  const [ang, setAng] = useState(28);
  const [mu, setMu] = useState(0.35);
  // ladder
  const [lw, setLw] = useState(20);
  const [lad, setLad] = useState(62);
  const [muF, setMuF] = useState(0.4);
  // pulley
  const [m1, setM1] = useState(3);
  const [m2, setM2] = useState(1.6);

  const W = m * G;
  const th = (ang * Math.PI) / 180;
  const R = W * Math.cos(th);
  const drive = W * Math.sin(th);
  const Fmax = mu * R;
  const slides = drive > Fmax + 1e-9;
  const acc = slides ? Math.max(0, (drive - Fmax) / m) : 0;

  const lth = (lad * Math.PI) / 180;
  const ladderW = lw * G;
  const nWall = ladderW / (2 * Math.tan(lth));
  const nFloor = ladderW;
  const muMin = 1 / (2 * Math.tan(lth));
  const ladderSlides = muF < muMin;

  const pacc = (Math.abs(m1 - m2) / (m1 + m2)) * G;
  const tension = (2 * m1 * m2 * G) / (m1 + m2);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={scene}
          onChange={setScene}
          options={[
            { id: 'incline', label: 'ආනත තලය' },
            { id: 'ladder', label: 'ඉණිමඟ' },
            { id: 'pulley', label: 'කප්පි රෝදය' },
          ]}
        />
        <div className="flex gap-1">
          <button onClick={() => setExplode((v) => !v)} className={`btn ${explode ? 'btn-on' : ''}`}>
            {explode ? <Zap size={13} /> : <ZapOff size={13} />} බල විභේදනය
          </button>
          <button onClick={onStudy} className="btn">
            <Info size={13} /> සිද්ධාන්ත
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        <Card
          title={<span>බල රූපය <span className="font-serifSi text-[10px] italic text-teal">(Free-body diagram)</span></span>}
          right={<span className="chip"><ArrowDownToLine size={10} /> {explode ? 'බල විභේදනය සක්‍රීයයි' : 'සම්පූර්ණ බල'}</span>}
        >
          <PlotCanvas
            xMin={-4}
            xMax={7.5}
            yMin={-1.2}
            yMax={5.2}
            height={340}
            draw={({ axes, line, arrow, text, ctx, sx, sy }) => {
              axes({ grid: false });
              if (scene === 'incline') {
                const L = 6.2;
                const hx = 0;
                const hy = 0;
                const tx = hx + L * Math.cos(th);
                const ty = hy + L * Math.sin(th);
                ctx.save();
                ctx.fillStyle = 'rgba(148,163,184,0.14)';
                ctx.beginPath();
                ctx.moveTo(sx(hx), sy(hy));
                ctx.lineTo(sx(tx), sy(ty));
                ctx.lineTo(sx(tx), sy(hy));
                ctx.closePath();
                ctx.fill();
                ctx.restore();
                line([[hx, hy], [tx, ty]], 'rgba(226,232,240,0.5)', 2);
                line([[hx, hy], [tx, hy]], 'rgba(226,232,240,0.2)', 1.2, [4, 4]);
                // angle
                ctx.save();
                ctx.strokeStyle = C.ember;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.arc(sx(hx), sy(hy), 40, -th, 0);
                ctx.stroke();
                ctx.restore();
                text(0.85 * Math.cos(th / 2), 0.85 * Math.sin(th / 2), `${ang}°`, C.ember, -14, 4);

                const s = 3.2;
                const bx = hx + s * Math.cos(th);
                const by = hy + s * Math.sin(th);
                // block
                ctx.save();
                ctx.translate(sx(bx), sy(by));
                ctx.rotate(-th);
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(-14, -22, 28, 22);
                ctx.restore();
                // weight
                arrow(bx, by, bx, by - 1.5, C.rose, 2.2);
                text(bx, by - 1.5, `W = ${nf(W, 1)} N`, C.rose, 6, 10);
                // normal
                arrow(bx, by, bx - 1.4 * Math.sin(th), by + 1.4 * Math.cos(th), C.teal, 2.2);
                text(bx - 1.4 * Math.sin(th), by + 1.4 * Math.cos(th), `R = ${nf(R, 1)}`, C.teal, 4, -4);
                // friction (up the plane if slides)
                const fdir = slides ? 1 : -1;
                const f = slides ? Fmax : drive;
                arrow(bx, by, bx + fdir * 1.3 * Math.cos(th), by + fdir * 1.3 * Math.sin(th), C.violet, 2.2);
                text(bx + fdir * 1.3 * Math.cos(th), by + fdir * 1.3 * Math.sin(th), `F = ${nf(f, 1)}`, C.violet, 6, 12);

                if (explode) {
                  // decompose weight: components dashed
                  const cx = bx - 1.5 * Math.sin(th);
                  const cy = by - 1.5 * Math.cos(th);
                  line([[bx, by], [cx, cy]], 'rgba(251,113,133,0.7)', 1.4, [4, 3]);
                  line([[cx, cy], [bx, by - 1.5]], 'rgba(251,113,133,0.45)', 1, [3, 3]);
                  line([[cx, cy], [bx - 1.5 * Math.sin(th), by]], 'rgba(251,113,133,0.45)', 1, [3, 3]);
                  text(cx, cy, `W sinθ = ${nf(drive, 1)}`, C.rose, 4, 14);
                  text(bx - 1.6 * Math.sin(th), by + 0.2, `W cosθ = ${nf(R, 1)}`, C.rose, 4, 18);
                }
                text(tx - 1.2, ty + 0.5, `μ = ${nf(mu, 2)}`, 'rgba(226,232,240,0.6)');
              }

              if (scene === 'ladder') {
                const L = 5.4;
                const footX = L * Math.cos(lth);
                const topY = L * Math.sin(lth);
                // wall + floor
                ctx.save();
                ctx.strokeStyle = 'rgba(226,232,240,0.35)';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(sx(0), sy(0));
                ctx.lineTo(sx(0), sy(5.4));
                ctx.moveTo(sx(-1.2), sy(0));
                ctx.lineTo(sx(6.4), sy(0));
                ctx.stroke();
                ctx.restore();
                line([[0, topY], [footX, 0]], C.ember, 5);
                line([[footX * 0.5, topY * 0.5], [footX * 0.5, 0]], 'rgba(251,113,133,0.6)', 1.4, [4, 4]);
                arrow(footX * 0.5, topY * 0.5, footX * 0.5, topY * 0.5 - 1.2, C.rose, 2.2);
                text(footX * 0.5, topY * 0.5 - 1.2, `W = ${nf(ladderW, 0)} N`, C.rose, 6, 12);
                arrow(footX, 0, footX, 1.3, C.teal, 2.2);
                text(footX, 1.3, `N_A = ${nf(nFloor, 0)}`, C.teal, 6, 0);
                arrow(footX, 0, footX - 1.2, 0, C.violet, 2.2);
                text(footX - 1.2, 0, `F = ${nf(nWall, 1)}`, C.violet, -46, -8);
                arrow(0, topY, 1.3, topY, C.sky, 2.2);
                text(1.3, topY, `N_B = ${nf(nWall, 1)}`, C.sky, 6, -6);
                ctx.save();
                ctx.strokeStyle = C.ember;
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.arc(sx(footX), sy(0), 34, Math.PI, Math.PI + lth, false);
                ctx.stroke();
                ctx.restore();
                text(footX - 0.9, 0.34, `${lad}°`, C.ember, 0, 0);
                text(2.4, 4.6, `μ_අවශ්‍ය ≥ ${nf(muMin, 3)}`, ladderSlides ? C.rose : C.teal);
              }

              if (scene === 'pulley') {
                const topX = 1.6;
                const topY = 4.2;
                ctx.save();
                ctx.strokeStyle = 'rgba(226,232,240,0.4)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(sx(topX), sy(topY), 24, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(sx(topX), sy(topY - 0.55));
                ctx.lineTo(sx(topX), sy(5.1));
                ctx.stroke();
                ctx.restore();
                line([[topX - 0.52, topY - 0.1], [topX - 0.52, 1.4]], 'rgba(226,232,240,0.65)', 1.6);
                line([[topX + 0.52, topY - 0.1], [topX + 0.52, 2.1]], 'rgba(226,232,240,0.65)', 1.6);
                ctx.save();
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(sx(topX - 0.52) - 15, sy(1.4), 30, 26);
                ctx.fillStyle = '#2dd4bf';
                ctx.fillRect(sx(topX + 0.52) - 15, sy(2.1), 30, 22);
                ctx.restore();
                arrow(topX - 0.52, 1.4, topX - 0.52, 2.1, C.sky, 2);
                arrow(topX + 0.52, 2.1, topX + 0.52, 2.8, C.sky, 2);
                arrow(topX - 0.52, 1.4, topX - 0.52, 0.4, C.rose, 2);
                arrow(topX + 0.52, 2.1, topX + 0.52, 1.1, C.rose, 2);
                text(topX - 0.52, 2.1, `T = ${nf(tension, 1)} N`, C.sky, 8, 0);
                text(topX - 0.52, 0.4, `${nf(m1, 1)} kg`, C.rose, 8, 0);
                text(topX + 0.52, 1.1, `${nf(m2, 1)} kg`, C.rose, 8, 0);
                text(topX, 5.0, 'a = ' + nf(pacc, 2) + ' m s⁻²', 'rgba(226,232,240,0.7)', -30, 0);
              }
            }}
          />
        </Card>

        <div className="space-y-3">
          <Card title={<span>සමතුලිතතා විශ්ලේෂණය <span className="font-serifSi text-[10px] italic text-teal">(Equilibrium)</span></span>}>
            {scene === 'incline' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="බර W = mg" value={nf(W, 1) + ' N'} />
                  <Stat label="සාමාන්‍ය ප්‍රතික්‍රියාව R" value={nf(R, 1) + ' N'} tone="teal" />
                  <Stat label="තලය දිගේ බලය" value={nf(drive, 1) + ' N'} tone="rose" />
                  <Stat label="සීමා ඝර්ෂණය μR" value={nf(Fmax, 1) + ' N'} tone="ember" />
                </div>
                <div className={`rounded-lg border px-2.5 py-2 text-[11.5px] ${slides ? 'border-rose-400/35 bg-rose-500/10 text-rose-200' : 'border-teal/35 bg-teal/10 text-teal'}`}>
                  {slides ? (
                    <>
                      <M tex={`mg\\sin\\theta > \\mu R`} /> ⇒ අංශුව ලිස්සා යයි; ත්වරණය {nf(acc, 2)} m s⁻².
                    </>
                  ) : (
                    <>
                      <M tex={`mg\\sin\\theta \\le \\mu R`} /> ⇒ අංශුව සමතුලිතව පවතී (ඝර්ෂණය {nf(drive, 1)} N පමණක් අවශ්‍ය).
                    </>
                  )}
                </div>
                <Formula tex={`R=mg\\cos\\theta=${nf(R, 1)},\\quad ma=mg\\sin\\theta-\\mu R=${nf(m * acc, 1)}`} />
                <div className="space-y-2 pt-1">
                  <Slider label="ස්කන්ධය m" en="mass" value={m} min={0.5} max={12} step={0.1} onChange={setM} unit=" kg" />
                  <Slider label="ආනතිය α" en="inclination" value={ang} min={5} max={75} step={1} onChange={setAng} unit="°" />
                  <Slider label="ඝර්ෂණ සංගුණකය μ" en="friction" value={mu} min={0} max={1} step={0.01} onChange={setMu} />
                </div>
              </div>
            )}

            {scene === 'ladder' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="ඉණිමඟ බර" value={nf(ladderW, 0) + ' N'} />
                  <Stat label="බිත්ති ප්‍රතික්‍රියාව N_B" value={nf(nWall, 1) + ' N'} tone="teal" />
                  <Stat label="බිම N_A" value={nf(nFloor, 0) + ' N'} />
                  <Stat label="අවශ්‍ය μ" value={nf(muMin, 3)} tone="ember" />
                </div>
                <Formula tex={`\\text{මොහොත ගන්නා ලක්ෂ්‍යය }A:\\quad N_B L\\sin\\theta=W\\frac{L}{2}\\cos\\theta`} />
                <div className={`rounded-lg border px-2.5 py-2 text-[11.5px] ${ladderSlides ? 'border-rose-400/35 bg-rose-500/10 text-rose-200' : 'border-teal/35 bg-teal/10 text-teal'}`}>
                  {ladderSlides
                    ? `μ = ${nf(muF, 2)} < ${nf(muMin, 3)} ⇒ ඉණිමඟ ලිස්සා යයි.`
                    : `μ = ${nf(muF, 2)} ≥ ${nf(muMin, 3)} ⇒ ඉණිමඟ සමතුලිතව පවතී.`}
                </div>
                <div className="space-y-2 pt-1">
                  <Slider label="ඉණිමඟ බර (kg)" en="mass" value={lw} min={5} max={60} step={1} onChange={setLw} unit=" kg" />
                  <Slider label="කෝණය θ" en="angle with floor" value={lad} min={20} max={85} step={1} onChange={setLad} unit="°" />
                  <Slider label="බිම ඝර්ෂණය μ" en="floor friction" value={muF} min={0} max={1} step={0.01} onChange={setMuF} />
                </div>
              </div>
            )}

            {scene === 'pulley' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="ත්වරණය a" value={nf(pacc, 2) + ' m s⁻²'} tone="ember" />
                  <Stat label="ආතතිය T" value={nf(tension, 1) + ' N'} tone="teal" />
                  <Stat label="m₁g" value={nf(m1 * G, 1) + ' N'} />
                  <Stat label="m₂g" value={nf(m2 * G, 1) + ' N'} />
                </div>
                <Formula tex={`a=\\frac{m_1-m_2}{m_1+m_2}g=${nf(pacc, 2)},\\quad T=\\frac{2m_1m_2}{m_1+m_2}g=${nf(tension, 1)}`} />
                <p className="text-[11.5px] leading-relaxed text-slate-400">
                  ලිස්සන රහිත කප්පියක් සඳහා ආතතිය දෙපසම සමානයි. ස්කන්ධ දෙක සමාන නම් පද්ධතිය සමතුලිත වේ.
                </p>
                <div className="space-y-2 pt-1">
                  <Slider label="m₁" value={m1} min={0.5} max={10} step={0.1} onChange={setM1} unit=" kg" />
                  <Slider label="m₂" value={m2} min={0.5} max={10} step={0.1} onChange={setM2} unit=" kg" />
                </div>
              </div>
            )}
          </Card>
          <Card title="A/L උපදෙස්">
            <TipList items={[
              "බල රූපය පළමුව අඳින්න; සියලු බල දිශාවන් සමඟ ලකුණු කරන්න.",
              "ආනත තලයක $R=mg\\cos\\alpha$ — $mg$ නොවේ.",
              "ඝර්ෂණය සැමවිටම චලිත ප්‍රවණතාවට ප්‍රතිවිරුද්ධයි.",
              "ඉණිමඟට මොහොත ගැනීමට බිම ස්පර්ශ ලක්ෂ්‍යය තෝරන්න.",
              "$g$ සඳහා ප්‍රශ්නයේ දී ඇති අගය භාවිත කරන්න.",
            ]} />
          </Card>
        </div>
      </div>
    </div>
  );
}
