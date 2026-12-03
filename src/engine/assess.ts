import { bavarian, Conversion, Subject } from "./bavarian";
import { BoardId } from "./boards";
import { requiredDocuments, DocItem } from "./documents";
import { APS_MIN_PERCENT, evaluateRoutes, evaluateUniversity, GermanLevel, Profile, Route, UniVerdict } from "./eligibility";
import { FieldId, fieldById } from "./fields";
import { nextSteps, Step } from "./nextSteps";
import { gradeTargets, marksToReach, Target, Totals } from "./targets";
import { UNIVERSITIES } from "./universities";

/** Everything the form collects. The saved UI state satisfies this structurally. */
export interface AssessInput {
  board: BoardId;
  nmin: number;
  mode: "subjects" | "overall";
  subjects: Subject[];
  overall: string;
  field: FieldId;
  jeeAdvanced: boolean;
  oneYearDone: boolean;
  oneYearField: FieldId;
  german: GermanLevel;
}

export interface Assessment {
  /** Overall percentage, or null until there is something valid to convert. */
  percentage: number | null;
  /** Sum of valid subject rows; null in overall-percentage mode. */
  totals: Totals | null;
  nminValid: boolean;
  conversion: Conversion | null;
  /** Rows the user filled in that cannot be counted. */
  invalidRows: number;
  overallOutOfRange: boolean;
  profile: Profile | null;
  routes: Route[] | null;
  verdicts: UniVerdict[];
  steps: Step[];
  docs: DocItem[];
  targets: Target[];
  sop: string;
}

const STATUS_ORDER = { yes: 0, confirm: 1, no: 2 } as const;

const SOP_BOARD: Record<BoardId, string> = {
  nios: "the National Institute of Open Schooling (NIOS)",
  cbse: "the CBSE",
  cisce: "the CISCE (ISC)",
  state: "my state board",
};

export const isValidRow = (s: Subject) =>
  Number.isFinite(s.marks) && Number.isFinite(s.max) && s.max > 0 && s.marks >= 0 && s.marks <= s.max;

/** Single pure pass from form state to every result the page shows. */
export function assess(input: AssessInput): Assessment {
  const nminValid = Number.isFinite(input.nmin) && input.nmin > 0 && input.nmin < 100;

  let percentage: number | null = null;
  let totals: Totals | null = null;
  let invalidRows = 0;
  let overallOutOfRange = false;

  if (input.mode === "overall") {
    const v = input.overall.trim() === "" ? NaN : Number(input.overall);
    if (Number.isFinite(v) && v >= 0 && v <= 100) percentage = v;
    else overallOutOfRange = input.overall.trim() !== "";
  } else {
    const entered = input.subjects.filter((s) => Number.isFinite(s.marks));
    const valid = entered.filter(isValidRow);
    invalidRows = entered.length - valid.length;
    if (valid.length) {
      totals = { got: valid.reduce((a, s) => a + s.marks, 0), max: valid.reduce((a, s) => a + s.max, 0) };
      percentage = (totals.got / totals.max) * 100;
    }
  }

  const conversion = percentage !== null && nminValid ? bavarian(percentage, 100, input.nmin) : null;

  const empty: Assessment = {
    percentage, totals, nminValid, conversion, invalidRows, overallOutOfRange,
    profile: null, routes: null, verdicts: [], steps: [], docs: [], targets: [], sop: "",
  };
  if (percentage === null) return empty;

  const profile: Profile = {
    percentage,
    field: input.field,
    jeeAdvanced: input.jeeAdvanced,
    oneYearDone: input.oneYearDone,
    oneYearField: input.oneYearField,
    german: input.german,
  };
  const routes = evaluateRoutes(profile);
  const verdicts = UNIVERSITIES.map((u) => evaluateUniversity(u, profile, routes)).sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
  );
  const apsMarks = totals ? marksToReach(APS_MIN_PERCENT, totals) : null;

  return {
    ...empty,
    profile,
    routes,
    verdicts,
    steps: nextSteps(profile, routes, apsMarks),
    docs: requiredDocuments(input.board, routes),
    targets: nminValid ? gradeTargets(percentage, input.nmin, totals) : [],
    sop: conversion?.grade != null ? sopParagraph(input, percentage, conversion.grade, routes) : "",
  };
}

function sopParagraph(input: AssessInput, percentage: number, grade: number, routes: Route[]): string {
  const best = routes.find((r) => r.status === "yes") ?? routes.find((r) => r.status === "confirm");
  const opening =
    `I completed my senior secondary education through ${SOP_BOARD[input.board]} with an overall score of ` +
    `${percentage.toFixed(2)}%, which converts to a German grade of ${grade.toFixed(1)} under the modified Bavarian formula.`;
  const route = best
    ? ` Under the current APS criteria my route to a Bachelor's in ${fieldById(input.field).name.toLowerCase()} is ` +
      `${best.title.charAt(0).toLowerCase()}${best.title.slice(1)}, and I have planned my preparation around it.`
    : ` I am working towards the ${APS_MIN_PERCENT}% Class XII minimum that German admission now requires.`;
  return opening + route;
}
