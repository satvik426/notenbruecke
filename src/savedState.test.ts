import { describe, expect, it } from "vitest";
import { DEFAULTS, sanitizeState } from "./savedState";
import { decodeState, encodeState } from "./share";

describe("sanitizeState", () => {
  it("falls back to defaults for junk", () => {
    expect(sanitizeState(null)).toEqual(DEFAULTS);
    expect(sanitizeState("x")).toEqual(DEFAULTS);
    expect(sanitizeState([1, 2])).toEqual(DEFAULTS);
  });

  it("rejects unknown enum values and out-of-range numbers", () => {
    const s = sanitizeState({ board: "<script>", field: "hack", german: "Z9", nmin: 500, mode: "x" });
    expect(s.board).toBe("nios");
    expect(s.field).toBe("tech");
    expect(s.german).toBe("none");
    expect(s.nmin).toBe(33);
    expect(s.mode).toBe("subjects");
  });

  it("drops unknown keys, caps subjects and trims names", () => {
    const s = sanitizeState({
      evil: true,
      subjects: Array.from({ length: 40 }, () => ({ name: "a".repeat(500), marks: 120, max: 100 })),
    }) as unknown as Record<string, unknown>;
    expect("evil" in s).toBe(false);
    const subjects = s.subjects as { name: string; marks: number }[];
    expect(subjects).toHaveLength(15);
    expect(subjects[0].name).toHaveLength(60);
    expect(Number.isNaN(subjects[0].marks)).toBe(true);
  });

  it("only accepts a plain percentage string", () => {
    expect(sanitizeState({ overall: "82.60" }).overall).toBe("82.60");
    expect(sanitizeState({ overall: "1e9" }).overall).toBe("");
  });

  it("survives a share-link round trip", () => {
    const state = { ...DEFAULTS, board: "cbse" as const, overall: "71.25", mode: "overall" as const };
    expect(sanitizeState(decodeState(encodeState(state)))).toEqual({ ...state, subjects: state.subjects });
  });

  it("rejects a malformed link", () => {
    expect(decodeState("%%%not-base64")).toBeNull();
  });
});
