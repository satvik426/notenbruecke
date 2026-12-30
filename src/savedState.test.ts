import { describe, expect, it } from "vitest";
import { DEFAULTS, newRowId, sanitizeState } from "./savedState";
import { decodeState, encodeState, sharedCode, shareLink } from "./share";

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

describe("subject row ids", () => {
  it("keeps valid unique ids and replaces missing, malformed or duplicate ones", () => {
    const s = sanitizeState({
      subjects: [
        { id: "abc", name: "A", marks: 1, max: 100 },
        { id: "abc", name: "B", marks: 2, max: 100 },
        { id: "<b>", name: "C", marks: 3, max: 100 },
        { name: "D", marks: 4, max: 100 },
      ],
    });
    const ids = s.subjects.map((r) => r.id);
    expect(ids[0]).toBe("abc");
    expect(new Set(ids).size).toBe(4);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]{1,16}$/);
  });

  it("generates ids the sanitizer accepts", () => {
    expect(newRowId()).toMatch(/^[a-z0-9]{1,16}$/);
  });
});

describe("country fields", () => {
  it("round-trips a Lithuania result through a share link", () => {
    const state = { ...DEFAULTS, country: "lt" as const, english: "b2" as const, italian: "B1" as const };
    const back = sanitizeState(decodeState(encodeState(state)));
    expect([back.country, back.english, back.italian]).toEqual(["lt", "b2", "B1"]);
  });

  it("round-trips the fields added for France and the Netherlands", () => {
    const state = { ...DEFAULTS, country: "nl" as const, english: "ielts65" as const, french: "B2" as const, topGrades: "yes" as const };
    const back = sanitizeState(decodeState(encodeState(state)));
    expect([back.country, back.english, back.french, back.topGrades]).toEqual(["nl", "ielts65", "B2", "yes"]);
  });

  it("falls back to Germany and no language proof for unknown values", () => {
    const s = sanitizeState({ country: "xx", english: "<img>", italian: "C2", french: "C9", topGrades: true });
    expect([s.country, s.english, s.italian, s.french, s.topGrades]).toEqual(["de", "none", "none", "none", "unsure"]);
  });

  it("opens progress saved before countries existed as Germany", () => {
    expect(sanitizeState({ board: "cbse", overall: "80" }).country).toBe("de");
  });
});

describe("share links", () => {
  const link = shareLink("https://tool.example/", { ...DEFAULTS, overall: "81", mode: "overall" });

  it("keep the marks behind the #, where no server sees them", () => {
    const url = new URL(link);
    expect(url.search).toBe("");
    expect(sanitizeState(decodeState(sharedCode(url.hash, url.search)!)).overall).toBe("81");
  });
  it("still open when they were made the old way", () => {
    expect(sharedCode("#/", `?r=${encodeState({ overall: "70" })}`)).toBe(encodeState({ overall: "70" }));
  });
  it("ignore other pages and malformed codes", () => {
    for (const hash of ["", "#/", "#/table", "#/?r=", "#/?r=<script>", "#/?r=a%20b", `#/?r=${"a".repeat(17_000)}`]) expect(sharedCode(hash, "")).toBeNull();
  });
});
