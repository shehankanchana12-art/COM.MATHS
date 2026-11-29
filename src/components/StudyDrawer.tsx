import { useEffect, useRef } from 'react';
import { X, BookOpen, AlertTriangle, PenLine, ChevronRight, Sparkles, GraduationCap } from 'lucide-react';
import { STUDY, TOPICS, type TopicId } from '../data/study';
import { MathText, M } from '../lib/math';
import { Formula } from './ui';
import { useBilingual } from '../lib/i18n';

export function StudyDrawer({
  topicId,
  onClose,
  onChange,
  focus,
}: {
  topicId: TopicId | null;
  onClose: () => void;
  onChange: (id: TopicId) => void;
  focus?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { showEn } = useBilingual();
  const content = topicId ? STUDY[topicId] : null;
  const topic = TOPICS.find((t) => t.id === topicId);

  useEffect(() => {
    if (topicId && scrollRef.current) scrollRef.current.scrollTo({ top: 0 });
  }, [topicId]);

  if (!topicId || !content || !topic) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden" onClick={onClose} />
      <aside
        key={topicId}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[520px] animate-rise flex-col border-l border-white/10 bg-ink-900/95 shadow-2xl backdrop-blur-xl"
      >
        <header className="flex items-start gap-2 border-b border-white/10 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-1.5">
              <span className="chip border-ember/40 text-ember">
                <GraduationCap size={11} /> {topic.stream === 'pure' ? 'ශුද්ධ ගණිතය' : 'ව්‍යවහාරික ගණිතය'}
              </span>
              <span className="chip">ප්‍රශ්න පත්‍ර {topic.paper}</span>
            </div>
            <h2 className="truncate font-serifSi text-lg font-bold text-white">{topic.si}</h2>
            <p className="font-serifSi text-[11px] italic text-teal">{showEn ? topic.en : 'අධ්‍යයන පුවරුව'}</p>
          </div>
          <button onClick={onClose} className="btn shrink-0 p-2" aria-label="close">
            <X size={15} />
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {/* topic switcher */}
          <div className="-mx-1 flex gap-1 overflow-x-auto pb-1">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => onChange(t.id)}
                className={`shrink-0 rounded-lg border px-2 py-1 text-[10.5px] transition ${
                  t.id === topicId
                    ? 'border-ember/50 bg-ember/15 text-ember'
                    : 'border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.si.length > 18 ? t.si.slice(0, 17) + '…' : t.si}
              </button>
            ))}
          </div>

          <Section icon={<BookOpen size={14} />} title="මූලික සිද්ධාන්ත සහ සූත්‍ර" en="Core Theorems & Formulas">
            <div className="space-y-2.5">
              {content.theorems.map((t, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/10 bg-black/25 p-2.5"
                  id={focus && t.en.toLowerCase().includes(focus.toLowerCase()) ? 'drawer-focus' : undefined}
                >
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className="text-[12px] font-semibold text-slate-100">
                      {t.name}
                      {showEn && <span className="ml-1 font-serifSi text-[10px] italic text-teal">({t.en})</span>}
                    </span>
                  </div>
                  {t.tex && (
                    <div className="my-1 overflow-x-auto text-[13px] text-ember/95">
                      <M tex={t.tex} />
                    </div>
                  )}
                  <p className="text-[11.5px] leading-relaxed text-slate-400">
                    <MathText text={t.note} />
                  </p>
                </div>
              ))}
            </div>
          </Section>

          <Section icon={<PenLine size={14} />} title="පියවරෙන් පියවර විසඳුම් ක්‍රමය" en="Step-by-Step Worked Example">
            <div className="rounded-xl border border-teal/25 bg-teal/[0.06] p-3">
              <h4 className="mb-1 text-[12.5px] font-semibold text-teal">{content.example.title}</h4>
              <p className="mb-2 text-[11.5px] leading-relaxed text-slate-300">
                <MathText text={content.example.stem} />
              </p>
              <ol className="space-y-1.5">
                {content.example.steps.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 font-mono text-[10px] text-teal/70">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[11.5px] leading-relaxed text-slate-300">
                      <MathText text={s.replace(/^පියවර\s*\d+\s*/, '')} />
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-ember/30 bg-ember/10 px-2 py-1.5 text-[11.5px] text-ember">
                <Sparkles size={12} className="mt-0.5 shrink-0" />
                <span>
                  <strong className="mr-1">පිළිතුර:</strong>
                  <MathText text={content.example.answer} />
                </span>
              </div>
            </div>
          </Section>

          <Section icon={<AlertTriangle size={14} />} title="විභාග ඉලක්කගත කරුණු" en="Common A/L Paper Traps">
            <ul className="space-y-1.5">
              {content.traps.map((t, i) => (
                <li key={i} className="flex gap-2 rounded-lg border border-rose-400/20 bg-rose-500/[0.07] px-2 py-1.5">
                  <AlertTriangle size={11} className="mt-0.5 shrink-0 text-rose-400" />
                  <span className="text-[11.5px] leading-relaxed text-rose-100/80">
                    <MathText text={t} />
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section icon={<ChevronRight size={14} />} title="කෙටි පුහුණු ගැටලු" en="Quick Practice Problems">
            <div className="space-y-2">
              {content.practice.map((p, i) => (
                <details key={i} className="group rounded-xl border border-white/10 bg-black/25 open:border-ember/30">
                  <summary className="flex cursor-pointer list-none items-start gap-2 px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-200">
                    <span className="mt-0.5 font-mono text-[10px] text-ember">Q{i + 1}</span>
                    <span className="flex-1">
                      <MathText text={p.q} />
                    </span>
                    <ChevronRight size={13} className="mt-0.5 shrink-0 text-slate-500 transition group-open:rotate-90" />
                  </summary>
                  <div className="space-y-1.5 border-t border-white/10 px-3 py-2">
                    {p.steps.map((s, k) => (
                      <div key={k} className="text-[11.5px] leading-relaxed text-slate-400">
                        <MathText text={s} />
                      </div>
                    ))}
                    <div className="rounded-lg bg-ember/10 px-2 py-1 text-[11.5px] text-ember">
                      <strong>පිළිතුර: </strong>
                      <MathText text={p.answer} />
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </Section>

          <div className="pb-6 pt-1 text-center text-[10px] leading-relaxed text-slate-600">
            NIE A/L සංයුක්ත ගණිතය විෂය නිර්දේශය අනුව සකසන ලදී · ශුද්ධ හා ව්‍යවහාරික ගණිතය
          </div>
        </div>
      </aside>
    </>
  );
}

function Section({
  icon,
  title,
  en,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  en: string;
  children: React.ReactNode;
}) {
  const { showEn } = useBilingual();
  return (
    <section>
      <header className="mb-2 flex items-center gap-1.5">
        <span className="text-ember">{icon}</span>
        <h3 className="text-[12.5px] font-semibold tracking-wide text-slate-200">{title}</h3>
        {showEn && <span className="font-serifSi text-[10px] italic text-teal/80">({en})</span>}
      </header>
      {children}
    </section>
  );
}

export function FormulaBox({ tex }: { tex: string }) {
  return <Formula tex={tex} />;
}
