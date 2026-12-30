import { Subject } from "./engine/bavarian";
import { BOARDS, BoardId } from "./engine/boards";
import { FIELDS, FieldId } from "./engine/fields";
import { GermanLevel } from "./engine/eligibility";
import { COUNTRIES, CountryId } from "./engine/countries";
import { ENGLISH_PROOFS, EnglishProof, ITALIAN_LEVELS, ItalianLevel } from "./engine/abroad";
import { FRENCH_LEVELS, FrenchLevel } from "./engine/france";
import { TOP_GRADES, TopGrades } from "./engine/netherlands";

/** A marksheet row with a stable id, so React keeps focus and animation on the right row. */
export interface SubjectRow extends Subject {
  id: string;
}

export interface SavedState {
  country: CountryId;
  board: BoardId;
  nmin: number;
  mode: "subjects" | "overall";
  subjects: SubjectRow[];
  overall: string;
  field: FieldId;
  jeeAdvanced: boolean;
  oneYearDone: boolean;
  oneYearField: FieldId;
  german: GermanLevel;
  english: EnglishProof;
  italian: ItalianLevel;
  french: FrenchLevel;
  topGrades: TopGrades;
  docs: string[];
}

export const GERMAN_LEVELS: GermanLevel[] = ["none", "A1", "A2", "B1", "B2", "C1"];

let rowCounter = 0;
/** Short id for a new marksheet row: a counter keeps it unique, the random part keeps it unique across reloads. */
export const newRowId = () => `r${(++rowCounter).toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const DEFAULT_SUBJECTS: SubjectRow[] = ["English", "Mathematics", "Physics", "Chemistry", "Computer Science"].map(
  (name, i) => ({ id: `s${i + 1}`, name, marks: NaN, max: 100 }),
);

export const DEFAULTS: SavedState = {
  country: "de", english: "none", italian: "none", french: "none", topGrades: "unsure",
  board: "nios", nmin: 33, mode: "subjects", subjects: DEFAULT_SUBJECTS, overall: "",
  field: "tech", jeeAdvanced: false, oneYearDone: false, oneYearField: "tech", german: "none", docs: [],
};

const MAX_SUBJECTS = 15;
const MAX_NAME = 60;
const ROW_ID = /^[a-z0-9]{1,16}$/;

const oneOf = <T,>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;
const num = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : fallback;
const bool = (v: unknown) => v === true;

/**
 * Rebuilds state field by field from untrusted input (a shared link or old browser storage).
 * Unknown keys are dropped and every value is type- and range-checked, so a crafted link
 * can only ever produce a state the form itself could have produced.
 */
export function sanitizeState(input: unknown): SavedState {
  if (!input || typeof input !== "object" || Array.isArray(input)) return DEFAULTS;
  const o = input as Record<string, unknown>;
  const fieldIds = FIELDS.map((f) => f.id);

  const seen = new Set<string>();
  const subjects = Array.isArray(o.subjects)
    ? o.subjects.slice(0, MAX_SUBJECTS).flatMap((x): SubjectRow[] => {
        if (!x || typeof x !== "object") return [];
        const r = x as Record<string, unknown>;
        const max = num(r.max, 1, 1000, 100);
        let id = typeof r.id === "string" && ROW_ID.test(r.id) && !seen.has(r.id) ? r.id : newRowId();
        while (seen.has(id)) id = newRowId();
        seen.add(id);
        return [{
          id,
          name: typeof r.name === "string" ? r.name.slice(0, MAX_NAME) : "",
          marks: num(r.marks, 0, max, NaN),
          max,
        }];
      })
    : DEFAULTS.subjects;

  return {
    country: oneOf(o.country, COUNTRIES.map((c) => c.id), DEFAULTS.country),
    english: oneOf(o.english, ENGLISH_PROOFS, DEFAULTS.english),
    italian: oneOf(o.italian, ITALIAN_LEVELS, DEFAULTS.italian),
    french: oneOf(o.french, FRENCH_LEVELS, DEFAULTS.french),
    topGrades: oneOf(o.topGrades, TOP_GRADES, DEFAULTS.topGrades),
    board: oneOf(o.board, BOARDS.map((b) => b.id), DEFAULTS.board),
    nmin: num(o.nmin, 1, 99, DEFAULTS.nmin),
    mode: oneOf(o.mode, ["subjects", "overall"] as const, DEFAULTS.mode),
    subjects,
    overall: typeof o.overall === "string" && /^\d{0,3}(\.\d{0,2})?$/.test(o.overall) ? o.overall : "",
    field: oneOf(o.field, fieldIds, DEFAULTS.field),
    jeeAdvanced: bool(o.jeeAdvanced),
    oneYearDone: bool(o.oneYearDone),
    oneYearField: oneOf(o.oneYearField, fieldIds, DEFAULTS.oneYearField),
    german: oneOf(o.german, GERMAN_LEVELS, DEFAULTS.german),
    docs: Array.isArray(o.docs) ? o.docs.filter((d): d is string => typeof d === "string").slice(0, 100) : [],
  };
}
