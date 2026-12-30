import { Subject } from "./bavarian";
import { Totals } from "./targets";

/** Totals of the five strongest subjects, the basis Irish and Dutch rules use. Null with fewer than five. */
export function bestFive(subjects: Subject[]): Totals | null {
  if (subjects.length < 5) return null;
  const top = [...subjects].sort((a, b) => b.marks / b.max - a.marks / a.max).slice(0, 5);
  return { got: top.reduce((a, s) => a + s.marks, 0), max: top.reduce((a, s) => a + s.max, 0) };
}

export const percentOf = (t: Totals) => (t.got / t.max) * 100;

/** Percentage in the first subject whose name matches, or null when the student did not enter one. */
export function markIn(subjects: Subject[], name: RegExp): number | null {
  const row = subjects.find((s) => name.test(s.name));
  return row ? (row.marks / row.max) * 100 : null;
}
