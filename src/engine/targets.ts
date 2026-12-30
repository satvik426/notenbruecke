import { bavarian, gradeBands } from "./bavarian";
import { APS_MIN_PERCENT } from "./eligibility";

export interface Totals {
  /** Marks scored across all valid subjects. */
  got: number;
  /** Maximum marks across the same subjects. */
  max: number;
}

export interface Target {
  id: string;
  label: string;
  /** Lowest percentage (two decimals) that reaches the target. */
  percentage: number;
  reached: boolean;
  /** Extra marks needed across the marksheet, or null when only an overall percentage is known. */
  marksToGo: number | null;
}

/** Only the last pass mark is kept: on the server a visitor chooses it, so a growing cache could be filled on purpose. */
let cached: { nmin: number; bands: ReturnType<typeof gradeBands> } | null = null;
const bandsFor = (nmin: number) => {
  if (cached?.nmin !== nmin) cached = { nmin, bands: gradeBands(nmin) };
  return cached.bands;
};

/** Marks to add so that (got + x) / max reaches `percentage`. Zero when already there. */
export function marksToReach(percentage: number, totals: Totals): number {
  const needed = (percentage / 100) * totals.max - totals.got;
  return Math.max(0, Math.ceil(needed - 1e-9));
}

/** Smallest whole number of extra marks whose total converts to grade `g` or better. */
function marksForGrade(g: number, totals: Totals, reaches: (pct: number, g: number) => boolean): number | null {
  const room = Math.floor(totals.max - totals.got);
  for (let x = 0; x <= room; x++) {
    if (reaches(((totals.got + x) / totals.max) * 100, g)) return x;
  }
  return null;
}

/**
 * The APS minimum and a few German grade milestones, each with the percentage that reaches it.
 * Thresholds come from the same truncating formula as the conversion, so a target marked as
 * reached always matches the grade shown in the hero.
 */
export function gradeTargets(
  percentage: number,
  nmin: number,
  totals: Totals | null,
  grades: number[] = [2.5, 2.0, 1.5, 1.0],
): Target[] {
  const bands = bandsFor(nmin);
  const gradeAt = (pct: number) => bavarian(Math.min(pct, 100), 100, nmin).grade;
  const reaches = (pct: number, g: number) => {
    const grade = gradeAt(pct);
    return grade !== null && grade <= g + 1e-9;
  };

  const targets: Target[] = [{
    id: "aps",
    label: `APS minimum (${APS_MIN_PERCENT}%)`,
    percentage: APS_MIN_PERCENT,
    reached: percentage >= APS_MIN_PERCENT,
    marksToGo: totals ? marksToReach(APS_MIN_PERCENT, totals) : null,
  }];

  for (const g of grades) {
    const band = bands.find((b) => b.grade === g);
    if (!band) continue;
    targets.push({
      id: `g${g}`,
      label: `Grade ${g.toFixed(1).replace(".", ",")}`,
      percentage: band.min,
      // Judged with the formula itself, so totals like 423/501 agree with the grade shown above.
      reached: reaches(percentage, g),
      marksToGo: totals ? marksForGrade(g, totals, reaches) : null,
    });
  }
  return targets.sort((a, b) => a.percentage - b.percentage);
}
