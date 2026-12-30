import { bavarian, Conversion, Subject } from "./bavarian";
import { BoardId } from "./boards";
import { requiredDocuments, DocItem } from "./documents";
import { APS_MIN_PERCENT, evaluateRoutes, evaluateUniversity, GermanLevel, Profile, Route, UniVerdict } from "./eligibility";
import { FieldId, fieldById } from "./fields";
import { nextSteps, Step } from "./nextSteps";
import { gradeTargets, marksToReach, Target, Totals } from "./targets";
import { UNIVERSITIES } from "./universities";
import { boardById } from "./boards";
import { CountryId, countryById } from "./countries";
import {
  EnglishProof, ItalianLevel, SubjectCheck, italyDocs, italyRoutes, italySteps,
  lithuaniaDocs, lithuaniaRoutes, lithuaniaSteps, subjectChecks,
} from "./abroad";
import { austriaDocs, austriaRoutes, austriaSteps } from "./austria";
import { finlandDocs, finlandRoutes, finlandSteps } from "./finland";
import { FrenchLevel, franceDocs, franceRoutes, franceSteps } from "./france";
import { hungaryDocs, hungaryRoutes, hungarySteps } from "./hungary";
import { irelandDocs, irelandRoutes, irelandSteps, irelandTargets } from "./ireland";
import { netherlandsDocs, netherlandsRoutes, netherlandsSteps, TopGrades } from "./netherlands";
import { polandDocs, polandRoutes, polandSteps } from "./poland";
import { swedenDocs, swedenRoutes, swedenSteps } from "./sweden";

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
  french: FrenchLevel;
  /** Letter grades in five subjects, which decide Dutch research universities for CBSE and NIOS. */
  topGrades: TopGrades;
}

export interface Assessment {
  country: CountryId;
  board: BoardId;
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
    country: input.country, board: input.board, subjectChecks: null,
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

type AbroadResult = Pick<Assessment, "routes" | "steps" | "docs"> & Partial<Pick<Assessment, "targets" | "subjectChecks">>;

function assessAbroad(input: AssessInput, base: Assessment, percentage: number, valid: Subject[]): Assessment {
  const { board, english } = input;
  const bySubject = input.mode === "subjects" && valid.length > 0;
  // The pass mark is only shown for Germany, so a value cleared there must not break the other countries.
  const pass = base.nminValid ? input.nmin : boardById(board).nmin;
  let taught = "a";
  let result: AbroadResult;

  switch (input.country) {
    case "ie": {
      const targets = irelandTargets(percentage, base.totals, valid, board);
      const routes = irelandRoutes(percentage, targets, valid, board, english);
      result = { routes, targets, steps: irelandSteps(routes, targets, board), docs: irelandDocs(board) };
      break;
    }
    case "nl": {
      const routes = netherlandsRoutes({ percentage, subjects: bySubject ? valid : null, pass, board, topGrades: input.topGrades, english });
      result = { routes, steps: netherlandsSteps(routes, board), docs: netherlandsDocs(board) };
      break;
    }
    case "fr": {
      const routes = franceRoutes(percentage, pass, board, english, input.french);
      taught = input.french === "B2" ? "a French-taught" : "an English-taught";
      result = { routes, steps: franceSteps(routes, input.french), docs: franceDocs(board, routes) };
      break;
    }
    case "pl":
      taught = "an English-taught";
      result = { routes: polandRoutes(percentage, pass, board, english), steps: polandSteps(english), docs: polandDocs(board) };
      break;
    case "at":
      result = {
        routes: austriaRoutes(percentage, bySubject ? valid : null, board, input.german),
        steps: austriaSteps(percentage, input.german), docs: austriaDocs(board),
      };
      break;
    case "hu": {
      const routes = hungaryRoutes(percentage, bySubject ? valid : null, pass, english);
      taught = "an English-taught";
      result = { routes, steps: hungarySteps(routes), docs: hungaryDocs(routes) };
      break;
    }
    case "se": {
      const routes = swedenRoutes(percentage, valid, pass, board, english);
      taught = "an English-taught";
      result = { routes, steps: swedenSteps(routes, board), docs: swedenDocs(board, routes) };
      break;
    }
    case "fi": {
      const routes = finlandRoutes(percentage, valid, pass, board, english);
      taught = "an English-taught";
      result = { routes, steps: finlandSteps(routes, english), docs: finlandDocs(board) };
      break;
    }
    case "lt": {
      const checks = bySubject ? subjectChecks(valid) : null;
      taught = "an English-taught";
      result = {
        routes: lithuaniaRoutes(checks, english), subjectChecks: checks,
        steps: lithuaniaSteps(checks, english), docs: lithuaniaDocs(board, english),
      };
      break;
    }
    default: {
      const routes = italyRoutes(english, input.italian);
      if (routes.find((r) => r.status === "yes")?.id === "it-italian") taught = "an Italian-taught";
      result = { routes, steps: italySteps(routes, english, input.italian), docs: italyDocs(board, routes) };
    }
  }

  return {
    ...base, ...result,
    sop:
      `I completed my senior secondary education through ${SOP_BOARD[board]} with an overall score of ` +
      `${percentage.toFixed(2)}%, after twelve years of schooling. I am applying for ${taught} Bachelor's in ` +
      `${fieldById(input.field).name.toLowerCase()} in ${countryById(input.country).phrase}.`,
  };
}
