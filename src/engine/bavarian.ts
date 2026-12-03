/**
 * Modified Bavarian formula (KMK resolution of 15.03.1991 as amended 18.11.2004, Annex):
 *   x = 1 + 3 * (Nmax - Nd) / (Nmax - Nmin)
 * Section 4(4): the grade is determined to one decimal place; it is NOT rounded.
 */

export interface Subject {
  name: string;
  marks: number;
  max: number;
}

export interface Conversion {
  /** Overall percentage of maximum achievable marks (unrounded). */
  percentage: number;
  /** Raw formula output before truncation. */
  raw: number;
  /** German grade truncated to one decimal, clamped to 1.0. Null when below the pass mark. */
  grade: number | null;
  passed: boolean;
}

/** Truncate to one decimal without rounding (KMK 4(4)). Epsilon guards float noise like 1.9999999. */
export function truncateOneDecimal(x: number): number {
  return Math.floor(x * 10 + 1e-9) / 10;
}

export function bavarian(nd: number, nmax = 100, nmin = 33): Conversion {
  if (!(nmax > nmin)) throw new Error("Maximum mark must be greater than the pass mark.");
  if (nd > nmax) throw new Error("Marks cannot exceed the maximum.");
  const raw = 1 + (3 * (nmax - nd)) / (nmax - nmin);
  const passed = nd >= nmin;
  const grade = passed ? Math.max(1, truncateOneDecimal(raw)) : null;
  return { percentage: (nd / nmax) * 100, raw, grade, passed };
}

/** Overall percentage = total marks / total maximum marks (KMK 2(2): weighted arithmetic mean). */
export function overallPercentage(subjects: Subject[]): number | null {
  const valid = subjects.filter((s) => s.max > 0 && s.marks >= 0 && s.marks <= s.max);
  if (valid.length === 0) return null;
  const marks = valid.reduce((a, s) => a + s.marks, 0);
  const max = valid.reduce((a, s) => a + s.max, 0);
  return (marks / max) * 100;
}

/** Percentage needed to reach a given German grade (inverse formula), for "what if" hints. */
export function percentageForGrade(grade: number, nmin = 33): number {
  return 100 - ((grade - 1) * (100 - nmin)) / 3;
}

export interface Band {
  grade: number;
  /** Lowest percentage (two decimals) that yields this grade. */
  min: number;
  /** Highest percentage (two decimals) that yields this grade. */
  max: number;
}

/**
 * Percentage range for every German grade, found by evaluating the formula at every
 * two-decimal percentage. Exact for marksheets reported to two decimals, and it inherits
 * the truncation rule instead of re-deriving it algebraically.
 */
export function gradeBands(nmin = 33): Band[] {
  const bands = new Map<number, Band>();
  for (let h = Math.ceil(nmin * 100); h <= 10000; h++) {
    const p = h / 100;
    const g = bavarian(p, 100, nmin).grade;
    if (g === null) continue;
    const b = bands.get(g);
    if (b) {
      b.min = Math.min(b.min, p);
      b.max = Math.max(b.max, p);
    } else bands.set(g, { grade: g, min: p, max: p });
  }
  return [...bands.values()].sort((a, b) => a.grade - b.grade);
}
