import { useState } from 'react';
import {
  Sigma, Circle, Orbit, Grid2x2, Anchor, TrendingUp, Swords, PieChart,
  BookOpen, Github, Sparkles, ChevronRight, FlaskConical, GraduationCap,
  Calculator, Compass,
} from 'lucide-react';
import { BilingualProvider, BilingualToggle, T } from './lib/i18n';
import { TOPICS, type TopicId } from './data/study';
import { StudyDrawer } from './components/StudyDrawer';
import CalculusLab from './components/labs/CalculusLab';
import ConicsLab from './components/labs/ConicsLab';
import ComplexLab from './components/labs/ComplexLab';
import TrigMatrixLab from './components/labs/TrigMatrixLab';
import StaticsLab from './components/labs/StaticsLab';
import KinematicsLab from './components/labs/KinematicsLab';
import CollisionsLab from './components/labs/CollisionsLab';
import ProbabilityLab from './components/labs/ProbabilityLab';

const ICONS: Record<TopicId, typeof Sigma> = {
  calculus: Sigma,
  conics: Circle,
  complex: Orbit,
  trigmatrix: Grid2x2,
  statics: Anchor,
  kinematics: TrendingUp,
  collisions: Swords,
  probability: PieChart,
};

export default function App() {
  const [stream, setStream] = useState<'pure' | 'applied'>('pure');
  const [topic, setTopic] = useState<TopicId>('calculus');
  const [drawer, setDrawer] = useState<TopicId | null>(null);

  const active = TOPICS.find((t) => t.id === topic)!;
  const list = TOPICS.filter((t) => t.stream === stream);

  const openStudy = (id: TopicId) => setDrawer(id);

  const labs: Record<TopicId, React.ReactNode> = {
    calculus: <CalculusLab onStudy={() => openStudy('calculus')} />,
    conics: <ConicsLab onStudy={() => openStudy('conics')} />,
    complex: <ComplexLab onStudy={() => openStudy('complex')} />,
    trigmatrix: <TrigMatrixLab onStudy={() => openStudy('trigmatrix')} />,
    statics: <StaticsLab onStudy={() => openStudy('statics')} />,
    kinematics: <KinematicsLab onStudy={() => openStudy('kinematics')} />,
    collisions: <CollisionsLab onStudy={() => openStudy('collisions')} />,
    probability: <ProbabilityLab onStudy={() => openStudy('probability')} />,
  };

  return (
    <BilingualProvider>
      <div className="min-h-screen">
        {/* ---------------- header ---------------- */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-900/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-3 py-2.5 sm:px-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-ember/40 bg-ember/10 text-ember shadow-glow">
              <Sigma size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-serifSi text-[15px] font-bold leading-tight text-white sm:text-base">
                සංයුක්ත ගණිතය <span className="text-ember">·</span>{' '}
                <span className="text-[11px] font-normal tracking-widest text-teal">COM.MATHS</span>
              </h1>
              <p className="hidden text-[10.5px] text-slate-500 sm:block">
                G.C.E. උසස් පෙළ · සිංහල මාධ්‍ය · NIE විෂය නිර්දේශය අනුව අන්තර්ක්‍රියාකාරී ප්‍රයෝගාගාරය
              </p>
            </div>
            <div className="hidden items-center gap-1.5 md:flex">
              <span className="chip"><FlaskConical size={11} /> 8 ප්‍රයෝගාගාර</span>
              <span className="chip"><Calculator size={11} /> KaTeX</span>
              <span className="chip"><Compass size={11} /> Three.js</span>
            </div>
            <BilingualToggle />
            <a
              href="https://github.com/shehankanchana12-art/COM.MATHS"
              target="_blank"
              rel="noreferrer"
              className="btn p-2"
              title="GitHub"
            >
              <Github size={15} />
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-3 pb-10 pt-3 sm:px-5">
          {/* ---------------- hero ---------------- */}
          <section className="panel relative mb-3 overflow-hidden p-3 sm:p-4">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-ember/10 blur-2xl" />
            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <span className="chip border-ember/40 text-ember"><GraduationCap size={11} /> 2024/25 විෂය නිර්දේශය</span>
                  <span className="chip">ශුද්ධ + ව්‍යවහාරික</span>
                  <span className="chip">ප්‍රශ්න පත්‍ර I & II</span>
                </div>
                <h2 className="font-serifSi text-xl font-bold leading-snug text-white sm:text-2xl">
                  සූත්‍රයක් අඳින්න, අත්‍යාලෝක කරන්න, විසඳන්න.
                </h2>
                <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-slate-400">
                  <T si="සංයුක්ත ගණිතයේ" en="Combined Mathematics" /> සෑම ප්‍රධාන අංශයක්ම අන්තර්ක්‍රියාකාරී ලෙස ගවේෂණය කරන්න. ස්පර්ශක, කේතුජ, ආගන්ඩ් තල, බල විභේදන, ක්ෂිප්‍ය පථ හා ගැටුම් — සියල්ල ජීවමානව,
                  සමඟම A/L ලකුණු ක්‍රමයට අනුව පියවරෙන් පියවර විසඳුම්.
                </p>
              </div>
              <button onClick={() => openStudy(topic)} className="btn btn-on px-3 py-2">
                <BookOpen size={14} /> අධ්‍යයන පුවරුව
              </button>
            </div>
          </section>

          {/* ---------------- stream switch ---------------- */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-white/10 bg-black/25 p-1">
              <button
                onClick={() => { setStream('pure'); setTopic('calculus'); }}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition ${stream === 'pure' ? 'bg-ember/20 text-ember shadow-glow' : 'text-slate-400 hover:text-slate-200'}`}
              >
                ශුද්ධ ගණිතය <span className="ml-1 font-serifSi text-[10px] italic opacity-70">Pure</span>
              </button>
              <button
                onClick={() => { setStream('applied'); setTopic('statics'); }}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition ${stream === 'applied' ? 'bg-teal/20 text-teal shadow-[0_0_0_1px_rgba(45,212,191,.25)]' : 'text-slate-400 hover:text-slate-200'}`}
              >
                ව්‍යවහාරික ගණිතය <span className="ml-1 font-serifSi text-[10px] italic opacity-70">Applied</span>
              </button>
            </div>
            <span className="hidden text-[11px] text-slate-500 sm:inline">
              {stream === 'pure' ? 'ශ්‍රිත, ජ්‍යාමිතිය, සංකීර්ණ සංඛ්‍යා, න්‍යාස හා ශ්‍රේණි' : 'බල, චලිතය, ගැටුම් හා සම්භාවිතාව'}
            </span>
          </div>

          <div className="grid gap-3 lg:grid-cols-[240px_1fr]">
            {/* ---------------- topic rail ---------------- */}
            <aside className="lg:sticky lg:top-[62px] lg:self-start">
              <nav className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {list.map((t) => {
                  const Icon = ICONS[t.id];
                  const on = t.id === topic;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTopic(t.id)}
                      className={`group flex min-w-[165px] shrink-0 items-start gap-2 rounded-xl border p-2 text-left transition lg:w-full lg:min-w-0 ${
                        on
                          ? 'border-ember/50 bg-ember/[0.10] shadow-glow'
                          : 'border-white/10 bg-ink-800/50 hover:border-white/25 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className={`mt-0.5 rounded-lg p-1.5 ${on ? 'bg-ember/20 text-ember' : 'bg-white/5 text-slate-400 group-hover:text-slate-200'}`}>
                        <Icon size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[12px] font-semibold ${on ? 'text-ember' : 'text-slate-200'}`}>{t.si}</span>
                        <span className="block truncate font-serifSi text-[10px] italic text-slate-500">{t.en}</span>
                        <span className="mt-0.5 block truncate text-[10px] text-slate-500">{t.blurb}</span>
                      </span>
                      <ChevronRight size={13} className={`mt-1 shrink-0 ${on ? 'text-ember' : 'text-slate-600'}`} />
                    </button>
                  );
                })}
              </nav>

              <div className="mt-2 hidden rounded-xl border border-white/10 bg-ink-800/40 p-2.5 lg:block">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                  <Sparkles size={12} className="text-ember" /> ඉක්මන් ඉඟිය
                </div>
                <p className="text-[10.5px] leading-relaxed text-slate-500">
                  ඕනෑම ප්‍රස්තාරයක් හෝ ලක්ෂ්‍යයක් මත ක්ලික් කර අධ්‍යයන පුවරුව විවෘත කරන්න — සිද්ධාන්ත, පියවරෙන් පියවර විසඳුම් හා විභාග උගුල් එහි ඇත.
                </p>
              </div>
            </aside>

            {/* ---------------- lab ---------------- */}
            <section className="min-w-0">
              <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-serifSi text-lg font-bold text-white">{active.si}</h2>
                  <p className="font-serifSi text-[11px] italic text-teal">{active.en}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="chip">{active.stream === 'pure' ? 'ශුද්ධ' : 'ව්‍යවහාරික'}</span>
                  <span className="chip">ප්‍රශ්න පත්‍ර {active.paper}</span>
                  <button onClick={() => openStudy(topic)} className="btn">
                    <BookOpen size={12} /> සටහන්
                  </button>
                </div>
              </div>
              {labs[topic]}
            </section>
          </div>

          <footer className="mt-6 border-t border-white/10 pt-3 text-center text-[10.5px] leading-relaxed text-slate-600">
            සංයුක්ත ගණිතය ප්‍රයෝගාගාරය · ශ්‍රී ලංකා G.C.E. උසස් පෙළ සිංහල මාධ්‍ය සිසුන් සඳහා · දත්ත ඔබේ බ්‍රවුසරයේ පමණක් රැඳේ.
            <br />
            Built with React · Tailwind · KaTeX · Three.js — formulas rendered in real time.
          </footer>
        </main>

        <StudyDrawer
          topicId={drawer}
          onClose={() => setDrawer(null)}
          onChange={(id) => {
            setTopic(id);
            setDrawer(id);
            setStream(TOPICS.find((t) => t.id === id)!.stream);
          }}
        />
      </div>
    </BilingualProvider>
  );
}
