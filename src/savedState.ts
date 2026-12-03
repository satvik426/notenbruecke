import { Subject } from "./engine/bavarian";
import { BOARDS, BoardId } from "./engine/boards";
import { FIELDS, FieldId } from "./engine/fields";
import { GermanLevel } from "./engine/eligibility";

export interface SavedState {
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
  docs: string[];
}

export const GERMAN_LEVELS: GermanLevel[] = ["none", "A1", "A2", "B1", "B2", "C1"];

export const DEFAULT_SUBJECTS: Subject[] = ["English", "Mathematics", "Physics", "Chemistry", "Computer Science"].map(
  (name) => ({ name, marks: NaN, max: 100 }),
);

export const DEFAULTS: SavedState = {
  board: "nios", nmin: 33, mode: "subjects", subjects: DEFAULT_SUBJECTS, overall: "",
  field: "tech", jeeAdvanced: false, oneYearDone: false, oneYearField: "tech", german: "none", docs: [],
};

const MAX_SUBJECTS = 15;
const MAX_NAME = 60;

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

  const subjects = Array.isArray(o.subjects)
    ? o.subjects.slice(0, MAX_SUBJECTS).flatMap((x): Subject[] => {
        if (!x || typeof x !== "object") return [];
        const r = x as Record<string, unknown>;
        const max = num(r.max, 1, 1000, 100);
        return [{
          name: typeof r.name === "string" ? r.name.slice(0, MAX_NAME) : "",
          marks: num(r.marks, 0, max, NaN),
          max,
        }];
      })
    : DEFAULTS.subjects;

  return {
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
    docs: Array.isArray(o.docs) ? o.docs.filter((d): d is string => typeof d === "string").slice(0, 50) : [],
  };
}
