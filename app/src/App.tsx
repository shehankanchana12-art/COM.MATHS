import { useMemo, useState, type ComponentType } from 'react';
import {
  Sigma, Circle, Orbit, Grid2x2, Anchor, TrendingUp, Swords, PieChart, BookOpen,
  Github, ChevronRight, GraduationCap, Layers, Compass, Activity, Shapes, Scale,
  Gauge, Waves, BarChart3, SlidersHorizontal, MoveUpRight, Search, FlaskConical,
  ListChecks, BookMarked, X,
} from 'lucide-react';
import { BilingualProvider, BilingualToggle } from './lib/i18n';
import { UNITS, TOTAL_LESSONS, TOTAL_QUESTIONS, type Stream, unitsOf } from './data/curriculum';
import { LessonCard } from './components/LessonView';
import { MathText } from './lib/math';
import AlgebraLab from './components/labs/AlgebraLab';
import InequalityLab from './components/labs/InequalityLab';
import GeometryLab from './components/labs/GeometryLab';
import TrigLab from './components/labs/TrigLab';
import LimitsLab from './components/labs/LimitsLab';
import CalculusLab from './components/labs/CalculusLab';
import CoordinatesLab from './components/labs/CoordinatesLab';
import SeriesLab from './components/labs/SeriesLab';
import ComplexLab from './components/labs/ComplexLab';
import DiscreteLab from './components/labs/DiscreteLab';
import VectorsLab from './components/labs/VectorsLab';
import StaticsLab from './components/labs/StaticsLab';
import RigidLab from './components/labs/RigidLab';
import KinematicsLab from './components/labs/KinematicsLab';
import DynamicsLab from './components/labs/DynamicsLab';
import CollisionsLab from './components/labs/CollisionsLab';
import SHMLab from './components/labs/SHMLab';
import ProbabilityLab from './components/labs/ProbabilityLab';
import StatisticsLab from './components/labs/StatisticsLab';

const ICONS: Record<string, typeof Sigma> = {
  Sigma, SlidersHorizontal, Shapes, Compass, Activity, Circle, Layers, Orbit, Grid2x2,
  MoveUpRight, Anchor, Scale, TrendingUp, Gauge, Swords, Waves, PieChart, BarChart3,
};

const LABS: Record<string, ComponentType<{ onStudy: () => void }>> = {
  algebra: AlgebraLab, inequalities: InequalityLab, geometry: GeometryLab, trig: TrigLab,
  limits: LimitsLab, calculus: CalculusLab, coordinates: CoordinatesLab, series: SeriesLab,
  complex: ComplexLab, discrete: DiscreteLab, vectors: VectorsLab, statics: StaticsLab,
  rigid: RigidLab, kinematics: KinematicsLab, dynamics: DynamicsLab, collisions: CollisionsLab,
  shm: SHMLab, probability: ProbabilityLab, statistics: StatisticsLab,
};

type Tab = 'sim' | 'lessons' | 'practice';

export default function App() {
  const [stream, setStream] = useState<Stream>('pure');
  const [unitId, setUnitId] = useState(UNITS[0].id);
  const [tab, setTab] = useState<Tab>('sim');
  const [q, setQ] = useState('');
  const [openLesson, setOpenLesson] = useState<string | null>(null);

  const list = unitsOf(stream);
  const unit = UNITS.find((u) => u.id === unitId) ?? UNITS[0];
  const Lab = LABS[unit.lab] ?? CalculusLab;
  const Icon = ICONS[unit.icon] ?? Sigma;
  const lessonCount = unit.lessons.length;
  const practiceCount = unit.lessons.reduce((n, l) => n + l.practice.length, 0);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return list;
    return list.filter(
      (u) =>
        u.si.toLowerCase().includes(needle) ||
        u.en.toLowerCase().includes(needle) ||
        u.lessons.some((l) => l.title.toLowerCase().includes(needle) || l.titleEn.toLowerCase().includes(needle)),
    );
  }, [list, q]);

  const pick = (id: string) => {
    setUnitId(id);
    setTab('sim');
    setOpenLesson(null);
  };

  const pickStream = (s: Stream) => {
    setStream(s);
    setTab('sim');
    setQ('');
    setUnitId(unitsOf(s)[0].id);
  };

  return (
    <BilingualProvider>
      <div className="min-h-screen">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-900/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ember/40 bg-ember/10 text-ember">
              <Sigma size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-serifSi text-[15px] font-bold leading-tight text-white">
                සංයුක්ත ගණිතය <span className="text-ember">·</span>{' '}
                <span className="text-[11px] font-normal tracking-widest text-teal">COM.MATHS</span>
              </h1>
              <p className="hidden truncate text-[10.5px] text-slate-500 sm:block">
                NIE 2017/2024 විෂය නිර්දේශය · {UNITS.length} ඒකක · {TOTAL_LESSONS} පාඩම් · {TOTAL_QUESTIONS} ප්‍රශ්න
              </p>
            </div>
            <BilingualToggle compact />
            <a
              href="https://github.com/shehankanchana12-art/COM.MATHS"
              target="_blank"
              rel="noreferrer"
              className="btn shrink-0 p-2"
              aria-label="GitHub"
            >
              <Github size={15} />
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-3 pb-10 pt-3 sm:px-5">
          <section className="panel mb-3 p-3 sm:p-4">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="chip border-ember/40 text-ember">
                <GraduationCap size={11} /> NIE නිල විෂය නිර්දේශය
              </span>
              <span className="chip">{UNITS.length} ඒකක</span>
              <span className="chip hidden sm:inline-flex">{TOTAL_QUESTIONS} විසඳුම් සහිත ප්‍රශ්න</span>
            </div>
            <h2 className="font-serifSi text-[19px] font-bold leading-snug text-white sm:text-2xl">
              පාඩම, අනුකරණය, ප්‍රශ්නය — එකම තැනකින්.
            </h2>
            <p className="mt-1 hidden text-[12px] leading-relaxed text-slate-400 sm:block">
              සියලු ඒකක විෂය නිර්දේශයේ competency අංක සමඟ සම්බන්ධයි. අනුකරණය කරන්න, සිද්ධාන්ත කියවන්න, පසුව විභාග
              ප්‍රශ්න විසඳන්න — පිළිතුරු පියවරෙන් පියවර.
            </p>
            <div className="cell-scroll mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
              <span className="chip shrink-0"><FlaskConical size={11} /> {UNITS.length} අනුකරණ</span>
              <span className="chip shrink-0"><BookMarked size={11} /> සිද්ධාන්ත හා උදාහරණ</span>
              <span className="chip shrink-0"><ListChecks size={11} /> A/L උගුල් හා පුහුණුව</span>
            </div>
          </section>

          {/* stream + search */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="flex w-full rounded-xl border border-white/10 bg-black/25 p-1 sm:w-auto">
              <button
                onClick={() => pickStream('pure')}
                className={`flex-1 rounded-lg px-3 py-2 text-[12px] font-semibold transition sm:flex-none ${
                  stream === 'pure' ? 'bg-ember/20 text-ember' : 'text-slate-400'
                }`}
              >
                ශුද්ධ ගණිතය <span className="font-serifSi text-[10px] italic opacity-70">Pure</span>
              </button>
              <button
                onClick={() => pickStream('applied')}
                className={`flex-1 rounded-lg px-3 py-2 text-[12px] font-semibold transition sm:flex-none ${
                  stream === 'applied' ? 'bg-teal/20 text-teal' : 'text-slate-400'
                }`}
              >
                ව්‍යවහාරික <span className="font-serifSi text-[10px] italic opacity-70">Applied</span>
              </button>
            </div>
            <label className="relative flex min-w-0 flex-1 items-center">
              <Search size={14} className="pointer-events-none absolute left-2.5 text-slate-500" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ඒකකයක් හෝ පාඩමක් සොයන්න…"
                className="w-full rounded-xl border border-white/10 bg-black/25 py-2 pl-8 pr-8 text-[12px] text-slate-200 placeholder:text-slate-500 focus:border-ember/50 focus:outline-none"
              />
              {q && (
                <button onClick={() => setQ('')} className="absolute right-2 text-slate-500" aria-label="clear">
                  <X size={13} />
                </button>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[260px_1fr]">
            {/* unit rail: 2-col grid on mobile, list on desktop */}
            <aside className="lg:sticky lg:top-[62px] lg:self-start">
              <p className="mb-1.5 hidden text-[10px] font-semibold uppercase tracking-widest text-slate-500 lg:block">
                {stream === 'pure' ? 'ශුද්ධ ගණිතය · CM I' : 'ව්‍යවහාරික ගණිතය · CM II'}
              </p>
              <nav className="cell-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
                {filtered.map((u) => {
                  const U = ICONS[u.icon] ?? Sigma;
                  const on = u.id === unitId;
                  return (
                    <button
                      key={u.id}
                      onClick={() => pick(u.id)}
                      className={`flex min-h-[46px] w-[178px] shrink-0 items-center gap-2 rounded-xl border p-2 text-left transition lg:w-full ${
                        on
                          ? 'border-ember/50 bg-ember/[0.10]'
                          : 'border-white/10 bg-ink-800/50 hover:border-white/25'
                      }`}
                    >
                      <span className={`rounded-lg p-1.5 ${on ? 'bg-ember/20 text-ember' : 'bg-white/5 text-slate-400'}`}>
                        <U size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[11.5px] font-semibold leading-tight ${on ? 'text-ember' : 'text-slate-200'}`}>
                          {u.si}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-slate-500">
                          {u.lessons.length} පාඩම්
                        </span>
                      </span>
                    </button>
                  );
                })}
                {!filtered.length && (
                  <p className="w-full shrink-0 rounded-xl border border-white/10 bg-black/20 p-3 text-[11.5px] text-slate-500 lg:w-auto">
                    “{q}” සඳහා ගැලපෙන ඒකකයක් හමු නොවිණි.
                  </p>
                )}
              </nav>
            </aside>

            {/* unit content */}
            <section className="min-w-0">
              <div className="panel mb-2 p-3">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 rounded-lg bg-ember/15 p-1.5 text-ember">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serifSi text-[17px] font-bold leading-snug text-white sm:text-lg">{unit.si}</h2>
                    <p className="font-serifSi text-[11px] italic text-teal">{unit.en}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <span className="chip">ප්‍රශ්න පත්‍ර {unit.paper}</span>
                      <span className="chip">Grade {unit.grade}</span>
                      <span className="chip">competency {unit.lessons[0].competency}</span>
                      <span className="chip">{unit.periods} කාල පරාස</span>
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">{unit.blurb}</p>
              </div>

              <div className="cell-scroll mb-2 flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/25 p-1">
                {(
                  [
                    { id: 'sim', label: 'අනුකරණය', icon: FlaskConical, count: 1 },
                    { id: 'lessons', label: 'පාඩම්', icon: BookOpen, count: lessonCount },
                    { id: 'practice', label: 'ප්‍රශ්න', icon: ListChecks, count: practiceCount },
                  ] as const
                ).map((t) => {
                  const TIcon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11.5px] font-medium transition ${
                        tab === t.id ? 'bg-ember/20 text-ember' : 'text-slate-400'
                      }`}
                    >
                      <TIcon size={13} /> {t.label}
                      <span className={`rounded px-1 font-mono text-[10px] ${tab === t.id ? 'bg-ember/20' : 'bg-white/5'}`}>
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {tab === 'sim' && (
                <div>
                  <p className="mb-2 text-[11px] leading-relaxed text-slate-500">
                    <span className="text-teal">අනුකරණය:</span> {unit.sim}
                  </p>
                  <Lab onStudy={() => setTab('lessons')} />
                </div>
              )}

              {tab === 'lessons' && (
                <div className="space-y-2">
                  {unit.lessons.map((l, i) => (
                    <LessonCard
                      key={l.id}
                      lesson={l}
                      index={i + 1}
                      open={openLesson === l.id}
                      onToggle={() => setOpenLesson(openLesson === l.id ? null : l.id)}
                    />
                  ))}
                </div>
              )}

              {tab === 'practice' && (
                <div className="space-y-2">
                  {unit.lessons.map((l) => (
                    <div key={l.id} className="panel p-3">
                      <h3 className="mb-2 text-[12.5px] font-semibold text-slate-100">
                        {l.title} <span className="font-serifSi text-[10px] italic text-teal">· {l.practice.length} ප්‍රශ්න</span>
                      </h3>
                      <div className="space-y-2">
                        {l.practice.map((p, k) => (
                          <details key={k} className="group rounded-xl border border-white/10 bg-black/25 open:border-ember/30">
                            <summary className="flex cursor-pointer list-none items-start gap-2 px-2.5 py-2.5 text-[12px] leading-relaxed text-slate-200">
                              <span className="mt-0.5 font-mono text-[10px] text-ember">Q{k + 1}</span>
                              <span className="min-w-0 flex-1">
                                <MathText text={p.q} />
                              </span>
                              {p.paper && <span className="chip shrink-0 text-[9.5px]">P{p.paper}</span>}
                              <ChevronRight size={14} className="mt-0.5 shrink-0 text-slate-500 transition group-open:rotate-90" />
                            </summary>
                            <div className="space-y-1.5 border-t border-white/10 px-3 py-2">
                              {p.steps.filter(Boolean).map((s, j) => (
                                <p key={j} className="text-[11.5px] leading-relaxed text-slate-400">
                                  <MathText text={s} />
                                </p>
                              ))}
                              <div className="rounded-lg bg-ember/10 px-2 py-1.5 text-[11.5px] text-ember">
                                <strong>පිළිතුර: </strong>
                                <MathText text={p.answer} />
                              </div>
                            </div>
                          </details>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <footer className="mt-6 border-t border-white/10 pt-3 text-center text-[10.5px] leading-relaxed text-slate-600">
            NIE G.C.E. A/L සංයුක්ත ගණිතය විෂය නිර්දේශය (2017 සංශෝධනය) අනුව සැකසේ · ශුද්ධ CM I + ව්‍යවහාරික CM II
            <br />
            React · Tailwind · KaTeX · Three.js
          </footer>
        </main>
      </div>
    </BilingualProvider>
  );
}
