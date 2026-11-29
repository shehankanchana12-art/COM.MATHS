import { ChevronRight, BookOpen, PenLine, AlertTriangle, Sparkles, Target } from 'lucide-react';
import type { Lesson } from '../data/curriculum';
import { MathText } from '../lib/math';
import { Formula } from './ui';

export function LessonCard({
  lesson,
  index,
  open,
  onToggle,
}: {
  lesson: Lesson;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <section className={`panel overflow-hidden ${open ? 'border-ember/35' : ''}`}>
      <button onClick={onToggle} className="flex w-full items-start gap-2 p-3 text-left">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ember/15 font-mono text-[11px] text-ember">
          {String(index).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold leading-snug text-slate-100">{lesson.title}</span>
          <span className="mt-0.5 block font-serifSi text-[10.5px] italic text-teal">{lesson.titleEn}</span>
          <span className="mt-1 block text-[11px] leading-relaxed text-slate-400">
            <MathText text={lesson.goal} />
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="chip text-[9.5px]">{lesson.competency}</span>
          <ChevronRight size={15} className={`text-slate-500 transition ${open ? 'rotate-90 text-ember' : ''}`} />
        </span>
      </button>

      {open && (
        <div className="space-y-3 border-t border-white/10 px-3 pb-3 pt-3">
          <div>
            <SectionTitle icon={<BookOpen size={13} />} si="සිද්ධාන්ත හා පැහැදිලි කිරීම" en="Theory" />
            <div className="space-y-1.5">
              {lesson.notes.map((t, i) => (
                <p key={i} className="text-[12px] leading-relaxed text-slate-300">
                  <MathText text={t} />
                </p>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle icon={<Sparkles size={13} />} si="මූලික සූත්‍ර" en="Formulas" />
            <div className="space-y-1.5">
              {lesson.formulas.map((f, i) => (
                <div key={i}>
                  <Formula tex={f.tex} />
                  <p className="mt-1 px-1 text-[10.5px] leading-relaxed text-slate-500">
                    <MathText text={f.note} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle icon={<PenLine size={13} />} si="ලකුණු ක්‍රමයට විසඳුම" en="Worked example" />
            <div className="rounded-xl border border-teal/25 bg-teal/[0.06] p-2.5">
              <h4 className="mb-1 text-[12px] font-semibold text-teal">
                <MathText text={lesson.example.title} />
              </h4>
              <p className="mb-2 text-[11.5px] leading-relaxed text-slate-300">
                <MathText text={lesson.example.stem} />
              </p>
              <ol className="space-y-1.5">
                {lesson.example.steps.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] text-teal/70">{String(i + 1).padStart(2, '0')}</span>
                    <span className="min-w-0 text-[11.5px] leading-relaxed text-slate-300">
                      <MathText text={s.replace(/^පියවර\s*\d+\s*/, '')} />
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-2 rounded-lg border border-ember/30 bg-ember/10 px-2 py-1.5 text-[11.5px] text-ember">
                <strong className="mr-1">පිළිතුර:</strong>
                <MathText text={lesson.example.answer} />
              </div>
            </div>
          </div>

          <div>
            <SectionTitle icon={<AlertTriangle size={13} />} si="විභාග උගුල්" en="Exam traps" />
            <ul className="space-y-1.5">
              {lesson.traps.map((t, i) => (
                <li key={i} className="flex gap-2 rounded-lg border border-rose-400/20 bg-rose-500/[0.07] px-2 py-1.5 text-[11.5px] leading-relaxed text-rose-100/85">
                  <AlertTriangle size={11} className="mt-0.5 shrink-0 text-rose-400" />
                  <span className="min-w-0">
                    <MathText text={t} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SectionTitle icon={<Target size={13} />} si="පුහුණු ප්‍රශ්න" en="Practice" />
            <div className="space-y-1.5">
              {lesson.practice.map((p, i) => (
                <details key={i} className="group rounded-lg border border-white/10 bg-black/25 open:border-ember/30">
                  <summary className="flex cursor-pointer list-none items-start gap-2 px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-200">
                    <span className="mt-0.5 font-mono text-[10px] text-ember">Q{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <MathText text={p.q} />
                    </span>
                    <ChevronRight size={12} className="mt-0.5 shrink-0 text-slate-500 transition group-open:rotate-90" />
                  </summary>
                  <div className="space-y-1 border-t border-white/10 px-3 py-2">
                    {p.steps.filter(Boolean).map((s, j) => (
                      <p key={j} className="text-[11.5px] leading-relaxed text-slate-400">
                        <MathText text={s} />
                      </p>
                    ))}
                    <p className="rounded bg-ember/10 px-2 py-1 text-[11.5px] text-ember">
                      <strong>පිළිතුර: </strong>
                      <MathText text={p.answer} />
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function SectionTitle({ icon, si, en }: { icon: React.ReactNode; si: string; en: string }) {
  return (
    <h3 className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold tracking-wide text-slate-200">
      <span className="text-ember">{icon}</span>
      {si}
      <span className="font-serifSi text-[9.5px] font-normal italic text-teal/70">{en}</span>
    </h3>
  );
}
