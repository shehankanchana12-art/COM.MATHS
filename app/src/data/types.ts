export type Practice = {
  q: string;
  steps: string[];
  answer: string;
  paper?: 'I' | 'II' | 'I‑II';
};

export type Lesson = {
  id: string;
  title: string;
  titleEn: string;
  /** නිල විෂය නිර්දේශයේ competency level පරාසය */
  competency: string;
  goal: string;
  notes: string[];
  formulas: { tex: string; note: string }[];
  example: { title: string; stem: string; steps: string[]; answer: string };
  traps: string[];
  practice: Practice[];
};

export type Unit = {
  id: string;
  si: string;
  en: string;
  stream: 'pure' | 'applied';
  paper: 'I' | 'II';
  grade: '12' | '13';
  periods: number;
  blurb: string;
  icon: string;
  /** key into the lab registry in App.tsx */
  lab: string;
  /** short description of the simulation */
  sim: string;
  lessons: Lesson[];
};

export const countQuestions = (units: Unit[]) =>
  units.reduce((n, u) => n + u.lessons.reduce((m, l) => m + l.practice.length, 0), 0);
