import type { Lesson, Unit } from './types';
import { PURE_A } from './pure';
import { PURE_B } from './pure2';
import { APPLIED_A } from './applied';

export type { Lesson, Practice, Unit } from './types';

/** Every unit is mapped to the official NIE competency levels. */
export const UNITS: Unit[] = [...PURE_A, ...PURE_B, ...APPLIED_A];

export const TOTAL_LESSONS = UNITS.reduce((n, u) => n + u.lessons.length, 0);

export const TOTAL_QUESTIONS = UNITS.reduce(
  (n, u) => n + u.lessons.reduce((m, l) => m + l.practice.length, 0),
  0,
);

export const TOTAL_EXAMPLES = TOTAL_LESSONS;

export const TOTAL_FORMULAS = UNITS.reduce(
  (n, u) => n + u.lessons.reduce((m, l) => m + l.formulas.length, 0),
  0,
);

export const unitById = (id: string) => UNITS.find((u) => u.id === id);

export const lessonsOf = (id: string): Lesson[] => unitById(id)?.lessons ?? [];

export type Stream = 'pure' | 'applied';

export const unitsOf = (stream: Stream) => UNITS.filter((u) => u.stream === stream);

/** Search across lesson titles, content and questions. */
export function searchCurriculum(q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const hits: { unit: Unit; lesson: Lesson; where: string }[] = [];
  for (const unit of UNITS) {
    for (const lesson of unit.lessons) {
      const inTitle =
        lesson.title.toLowerCase().includes(needle) || lesson.titleEn.toLowerCase().includes(needle);
      const inBody = [lesson.goal, ...lesson.notes, ...lesson.traps, ...lesson.practice.map((p) => p.q)].some(
        (t) => t.toLowerCase().includes(needle),
      );
      if (inTitle || inBody) hits.push({ unit, lesson, where: inTitle ? 'මාතෘකාව' : 'අන්තර්ගතය' });
    }
  }
  return hits;
}
