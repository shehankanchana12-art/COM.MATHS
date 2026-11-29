import { useMemo, useState } from 'react';
import { Info, Plus, Minus } from 'lucide-react';
import { PlotCanvas, C } from '../../lib/plot';
import { Card, Formula, Segmented, Slider, Stat, TipList } from '../ui';
import { M } from '../../lib/math';
import { nf } from '../../lib/mathUtils';

type Mode = 'venn' | 'tree' | 'stats';

export default function ProbabilityLab({ onStudy }: { onStudy: () => void }) {
  const [mode, setMode] = useState<Mode>('venn');
  const [pa, setPa] = useState(0.5);
  const [pb, setPb] = useState(0.4);
  const [pab, setPab] = useState(0.15);

  const [prior, setPrior] = useState(0.3);
  const [sens, setSens] = useState(0.9);
  const [spec, setSpec] = useState(0.85);

  const [freq, setFreq] = useState<number[]>([4, 7, 12, 9, 5, 3]);
  const cw = 10;

  const pabC = Math.min(pab, pa, pb);
  const pAonly = pa - pabC;
  const pBonly = pb - pabC;
  const pUnion = pa + pb - pabC;
  const pNeither = Math.max(0, 1 - pUnion);
  const pAgivenB = pb > 0 ? pabC / pb : 0;
  const pBgivenA = pa > 0 ? pabC / pa : 0;

  const total = prior * sens + (1 - prior) * (1 - spec);
  const posterior = total > 0 ? (prior * sens) / total : 0;

  const stats = useMemo(() => {
    const N = freq.reduce((a, b) => a + b, 0);
    const mids = freq.map((_, i) => i * cw + cw / 2);
    const mean = N ? freq.reduce((s, f, i) => s + f * mids[i], 0) / N : 0;
    let cum = 0;
    let median = 0;
    let medClass = 0;
    const half = N / 2;
    for (let i = 0; i < freq.length; i++) {
      if (cum + freq[i] >= half && N > 0) {
        medClass = i;
        median = i * cw + ((half - cum) / (freq[i] || 1)) * cw;
        break;
      }
      cum += freq[i];
    }
    let maxF = 0;
    let modeClass = 0;
    freq.forEach((f, i) => {
      if (f > maxF) {
        maxF = f;
        modeClass = i;
      }
    });
    const f1 = freq[modeClass] || 0;
    const f0 = freq[modeClass - 1] ?? 0;
    const f2 = freq[modeClass + 1] ?? 0;
    const modeVal = 2 * f1 - f0 - f2 !== 0 ? modeClass * cw + ((f1 - f0) / (2 * f1 - f0 - f2)) * cw : modeClass * cw + cw / 2;
    const variance = N ? freq.reduce((s, f, i) => s + f * (mids[i] - mean) ** 2, 0) / N : 0;
    return { N, mean, median, modeVal, sd: Math.sqrt(variance), variance, medClass, modeClass, mids };
  }, [freq]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'venn', label: 'වෙන් රූපය' },
            { id: 'tree', label: 'රුක් රූපය / බේස්' },
            { id: 'stats', label: 'සමූහගත දත්ත' },
          ]}
        />
        <button onClick={onStudy} className="btn">
          <Info size={13} /> සිද්ධාන්ත
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        {mode === 'venn' && (
          <Card title={<span>වෙන් රූපය <span className="font-serifSi text-[10px] italic text-teal">(Venn diagram)</span></span>}>
            <PlotCanvas
              xMin={-3}
              xMax={3}
              yMin={-2}
              yMax={2}
              height={300}
              draw={({ text, ctx, sx, sy }) => {
                ctx.save();
                ctx.fillStyle = 'rgba(30,41,59,0.9)';
                ctx.fillRect(sx(-3), sy(1.9), sx(3) - sx(-3), sy(-1.9) - sy(1.9));
                ctx.strokeStyle = 'rgba(226,232,240,0.3)';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(sx(-3), sy(1.9), sx(3) - sx(-3), sy(-1.9) - sy(1.9));
                ctx.restore();
                const circle = (cx: number, fill: string, stroke: string) => {
                  ctx.save();
                  ctx.beginPath();
                  ctx.arc(sx(cx), sy(0), 78, 0, Math.PI * 2);
                  ctx.fillStyle = fill;
                  ctx.fill();
                  ctx.strokeStyle = stroke;
                  ctx.lineWidth = 1.6;
                  ctx.stroke();
                  ctx.restore();
                };
                circle(-1.05, 'rgba(245,158,11,0.16)', 'rgba(245,158,11,0.8)');
                circle(1.05, 'rgba(45,212,191,0.14)', 'rgba(45,212,191,0.8)');
                text(-2.1, 1.5, 'A', C.ember);
                text(2.2, 1.5, 'B', C.teal);
                text(-1.75, 0.35, nf(pAonly, 2), '#fbbf24', -6, 0);
                text(0, 0.9, nf(pabC, 2), '#fff', -12, 0);
                text(1.55, 0.35, nf(pBonly, 2), '#5eead4', 0, 0);
                text(0, -1.65, `P(A∪B) = ${nf(pUnion, 2)}   ·   P(A∩B) = ${nf(pabC, 2)}   ·   P(A\'∩B\') = ${nf(pNeither, 2)}`, 'rgba(226,232,240,0.75)', -6, 0);
              }}
            />
            <div className="mt-3 space-y-2">
              <Slider label="P(A)" value={pa} min={0} max={1} step={0.01} onChange={setPa} />
              <Slider label="P(B)" value={pb} min={0} max={1} step={0.01} onChange={setPb} />
              <Slider label="P(A ∩ B)" value={pab} min={0} max={Math.min(pa, pb)} step={0.01} onChange={setPab} />
            </div>
          </Card>
        )}

        {mode === 'tree' && (
          <Card title={<span>රුක් රූපය <span className="font-serifSi text-[10px] italic text-teal">(Tree diagram · Bayes)</span></span>}>
            <PlotCanvas
              xMin={0}
              xMax={10}
              yMin={0}
              yMax={6}
              height={300}
              draw={({ line, text, point }) => {
                line([[1, 3], [4, 4.6]], C.ember, 2);
                line([[1, 3], [4, 1.4]], C.sky, 2);
                line([[4, 4.6], [7.6, 5.2]], C.teal, 1.6);
                line([[4, 4.6], [7.6, 3.9]], C.rose, 1.6);
                line([[4, 1.4], [7.6, 2.2]], C.teal, 1.6);
                line([[4, 1.4], [7.6, 0.7]], C.rose, 1.6);
                point(1, 3, '#fff', 4);
                point(4, 4.6, C.ember, 4);
                point(4, 1.4, C.sky, 4);
                [5.2, 3.9, 2.2, 0.7].forEach((y) => point(7.6, y, '#94a3b8', 3));
                text(1.2, 3, `P(A)=${nf(prior, 2)}`, '#fff', 0, 18);
                text(2.4, 4.3, `A · ${nf(prior, 2)}`, C.ember, 0, 0);
                text(2.4, 1.9, `A' · ${nf(1 - prior, 2)}`, C.sky, 0, 0);
                text(6.2, 5.0, `+  ${nf(prior * sens, 3)}`, C.teal, 0, 0);
                text(6.2, 3.7, `−  ${nf(prior * (1 - sens), 3)}`, C.rose, 0, 0);
                text(6.2, 2.0, `+  ${nf((1 - prior) * (1 - spec), 3)}`, C.teal, 0, 0);
                text(6.2, 0.5, `−  ${nf((1 - prior) * spec, 3)}`, C.rose, 0, 0);
                text(0.4, 5.6, 'P(+|A) = ' + nf(sens, 2) + ',  P(+|A\') = ' + nf(1 - spec, 2), 'rgba(226,232,240,0.7)', 0, 0);
              }}
            />
            <div className="mt-3 space-y-2">
              <Slider label="පූර්ව P(A)" en="prior" value={prior} min={0.01} max={0.99} step={0.01} onChange={setPrior} />
              <Slider label="සංවේදීතාව P(+|A)" en="sensitivity" value={sens} min={0.5} max={1} step={0.01} onChange={setSens} />
              <Slider label="විශේෂතාව P(−|A′)" en="specificity" value={spec} min={0.5} max={1} step={0.01} onChange={setSpec} />
            </div>
          </Card>
        )}

        {mode === 'stats' && (
          <Card
            title={<span>සමූහගත සංඛ්‍යාත වගුව <span className="font-serifSi text-[10px] italic text-teal">(Grouped frequency)</span></span>}
            right={<span className="chip">N = {stats.N}</span>}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wide text-slate-500">
                    <th className="px-1 py-1">පන්තිය</th>
                    <th className="px-1 py-1">මධ්‍ය x</th>
                    <th className="px-1 py-1">සංඛ්‍යාත f</th>
                    <th className="px-1 py-1">fx</th>
                    <th className="px-1 py-1">සමුච්චිත</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {freq.map((f, i) => {
                    const cum = freq.slice(0, i + 1).reduce((a, b) => a + b, 0);
                    return (
                      <tr key={i} className={i === stats.medClass ? 'bg-ember/10 text-ember' : i === stats.modeClass ? 'bg-teal/10 text-teal' : 'text-slate-300'}>
                        <td className="px-1 py-1">
                          {i * cw}–{(i + 1) * cw}
                        </td>
                        <td className="px-1 py-1">{stats.mids[i]}</td>
                        <td className="px-1 py-1">
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              value={f}
                              onChange={(ev) =>
                                setFreq((prev) => {
                                  const n = [...prev];
                                  n[i] = Math.max(0, parseInt(ev.target.value || '0', 10));
                                  return n;
                                })
                              }
                              className="w-14 rounded border border-white/10 bg-black/30 px-1 py-0.5 text-right outline-none focus:border-ember/60"
                            />
                            <button onClick={() => setFreq((p) => p.map((v, k) => (k === i ? v + 1 : v)))} className="text-slate-500 hover:text-teal">
                              <Plus size={11} />
                            </button>
                            <button onClick={() => setFreq((p) => p.map((v, k) => (k === i ? Math.max(0, v - 1) : v)))} className="text-slate-500 hover:text-rose-400">
                              <Minus size={11} />
                            </button>
                          </div>
                        </td>
                        <td className="px-1 py-1">{f * stats.mids[i]}</td>
                        <td className="px-1 py-1">{cum}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="මධ්‍යන්‍යය x̄" value={nf(stats.mean, 2)} tone="ember" />
              <Stat label="මධ්‍යස්ථය M" value={nf(stats.median, 2)} tone="teal" />
              <Stat label="බහුලකය" value={nf(stats.modeVal, 2)} />
              <Stat label="ප්‍රමිතිය අපගමනය σ" value={nf(stats.sd, 2)} />
            </div>
            <div className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11px] leading-relaxed text-slate-300">
              <M tex={`M=L+\\frac{N/2-F}{f_m}c=${stats.medClass * cw}+\\frac{${nf(stats.N / 2, 1)}-${freq.slice(0, stats.medClass).reduce((a, b) => a + b, 0)}}{${freq[stats.medClass]}}\\cdot ${cw}=${nf(stats.median, 2)}`} block />
              <M tex={`\\sigma^2=\\frac{\\sum fx^2}{N}-\\bar x^2=${nf(stats.variance, 3)}\\Rightarrow \\sigma=${nf(stats.sd, 3)}`} block />
            </div>
          </Card>
        )}

        <div className="space-y-3">
          <Card title="ගණනය">
            <div className="space-y-2">
              {mode === 'venn' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Stat label="P(A ∩ B)" value={nf(pabC, 2)} tone="ember" />
                    <Stat label="P(A ∪ B)" value={nf(pUnion, 2)} tone="teal" />
                    <Stat label="P(A | B)" value={nf(pAgivenB, 3)} />
                    <Stat label="P(B | A)" value={nf(pBgivenA, 3)} />
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 text-[11.5px] text-slate-300">
                    <M tex={`P(A\\cup B)=P(A)+P(B)-P(A\\cap B)=${nf(pUnion, 2)}`} block />
                    <M tex={`P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}=${nf(pAgivenB, 3)}`} block />
                    <div className="mt-1 text-[11px] text-slate-400">
                      {Math.abs(pabC - pa * pb) < 0.01 ? 'A හා B ආසන්න නිදහස් (ස්වාධීන) වේ.' : 'A හා B ස්වාධීන නොවේ.'}
                    </div>
                  </div>
                </>
              )}
              {mode === 'tree' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Stat label="P(+)" value={nf(total, 4)} tone="ember" />
                    <Stat label="P(A | +)" value={nf(posterior, 4)} tone="teal" />
                  </div>
                  <Formula tex={`P(+)=P(A)P(+|A)+P(A')P(+|A')=${nf(total, 4)}`} />
                  <Formula tex={`P(A|+)=\\frac{P(A)P(+|A)}{P(+)}=\\frac{${nf(prior * sens, 4)}}{${nf(total, 4)}}=${nf(posterior, 4)}`} />
                  <p className="text-[11.5px] leading-relaxed text-slate-400">
                    මෙය <strong>බේස් ප්‍රමේයය</strong>යි. පූර්ව සම්භාවිතාව ඉතා කුඩා නම්, පරීක්ෂණය ධනාත්මක වුවද සැබෑ රෝගී අනුපාතය අඩු විය හැක.
                  </p>
                </>
              )}
              {mode === 'stats' && (
                <Formula tex={`\\bar x=\\frac{\\sum fx}{N}=\\frac{${freq.reduce((s, f, i) => s + f * stats.mids[i], 0)}}{${stats.N}}=${nf(stats.mean, 3)}`} />
              )}
            </div>
          </Card>
          <Card title="A/L උපදෙස්">
            <TipList items={[
              "පරස්පර විශේෂිත ⇒ $P(A\\cap B)=0$; ස්වාධීන ⇒ $P(A\\cap B)=P(A)P(B)$.",
              "කොන්දේසි සහිත සම්භාවිතාවේදී හරය කොන්දේසියේ සම්භාවිතාවයි.",
              "සමූහගත මධ්‍යස්ථයේදී $N/2$ හා සමුච්චිත සංඛ්‍යාත නිවැරදිව තෝරන්න.",
              "σ සොයන විට අවසානයේ වර්ගමූලය ගන්න.",
              "සම්භාවිතාව 0–1 අතර බව සැමවිටම පරීක්ෂා කරන්න.",
            ]} />
          </Card>
        </div>
      </div>
    </div>
  );
}

