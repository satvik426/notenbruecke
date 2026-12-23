import { bavarian, Conversion, Subject } from "./bavarian";
import { BoardId } from "./boards";
import { requiredDocuments, DocItem } from "./documents";
import { APS_MIN_PERCENT, evaluateRoutes, evaluateUniversity, GermanLevel, Profile, Route, UniVerdict } from "./eligibility";
import { FieldId, fieldById } from "./fields";
import { nextSteps, Step } from "./nextSteps";
import { gradeTargets, marksToReach, Target, Totals } from "./targets";
import { UNIVERSITIES } from "./universities";
import { CountryId, countryById } from "./countries";
import {
  EnglishProof, ItalianLevel, SubjectCheck, italyDocs, italyRoutes, italySteps,
  lithuaniaDocs, lithuaniaRoutes, lithuaniaSteps, subjectChecks,
} from "./abroad";

/** Everything the form collects. The saved UI state satisfies this structurally. */
export interface AssessInput {
  country: CountryId;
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
  english: EnglishProof;
  italian: ItalianLevel;
}

export interface Assessment {
  country: CountryId;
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
  /** Per-subject check against Lithuania's entry-subject minimum; null outside Lithuania or without subject marks. */
  subjectChecks: SubjectCheck[] | null;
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
  let valid: Subject[] = [];
  let totals: Totals | null = null;
  let invalidRows = 0;
  let overallOutOfRange = false;

  if (input.mode === "overall") {
    const v = input.overall.trim() === "" ? NaN : Number(input.overall);
    if (Number.isFinite(v) && v >= 0 && v <= 100) percentage = v;
    else overallOutOfRange = input.overall.trim() !== "";
  } else {
    const entered = input.subjects.filter((s) => Number.isFinite(s.marks));
    valid = entered.filter(isValidRow);
    invalidRows = entered.length - valid.length;
    if (valid.length) {
      totals = { got: valid.reduce((a, s) => a + s.marks, 0), max: valid.reduce((a, s) => a + s.max, 0) };
      percentage = (totals.got / totals.max) * 100;
    }
  }

  const conversion = percentage !== null && nminValid ? bavarian(percentage, 100, input.nmin) : null;

  const empty: Assessment = {
    country: input.country, subjectChecks: null,
    percentage, totals, nminValid, conversion, invalidRows, overallOutOfRange,
    profile: null, routes: null, verdicts: [], steps: [], docs: [], targets: [], sop: "",
  };
  if (percentage === null) return empty;
  if (input.country !== "de") return assessAbroad(input, empty, percentage, valid);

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

function assessAbroad(input: AssessInput, base: Assessment, percentage: number, valid: Subject[]): Assessment {
  const checks = input.mode === "subjects" && valid.length ? subjectChecks(valid) : null;
  const name = countryById(input.country).name;
  const field = fieldById(input.field).name.toLowerCase();
  const opening =
    `I completed my senior secondary education through ${SOP_BOARD[input.board]} with an overall score of ` +
    `${percentage.toFixed(2)}%, after twelve years of schooling.`;

  if (input.country === "lt") {
    const routes = lithuaniaRoutes(checks, input.english);
    return {
      ...base, routes, subjectChecks: checks,
      steps: lithuaniaSteps(checks, input.english),
      docs: lithuaniaDocs(input.board, input.english),
      sop: `${opening} I am applying for an English-taught Bachelor's in ${field} in ${name}.`,
    };
  }
  const routes = italyRoutes(input.english, input.italian);
  const lang = routes.find((r) => r.status === "yes")?.id === "it-italian" ? "an Italian-taught" : "a";
  return {
    ...base, routes,
    steps: italySteps(routes, input.english, input.italian),
    docs: italyDocs(input.board, routes),
    sop: `${opening} I am applying for ${lang} Bachelor's in ${field} in ${name}.`,
  };
}
