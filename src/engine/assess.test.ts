import { describe, expect, it } from "vitest";
import { assess, AssessInput } from "./assess";
import { bavarian, gradeBands } from "./bavarian";
import { gradeTargets, marksToReach } from "./targets";

const marks = (...values: number[]) => values.map((m, i) => ({ name: `S${i}`, marks: m, max: 100 }));

const base: AssessInput = {
  board: "cbse", nmin: 33, mode: "subjects", subjects: marks(78, 88, 84, 81, 92), overall: "",
  field: "tech", jeeAdvanced: false, oneYearDone: false, oneYearField: "tech", german: "B1",
};

describe("assess", () => {
  it("converts a full marksheet end to end", () => {
    const r = assess(base);
    expect(r.totals).toEqual({ got: 423, max: 500 });
    expect(r.percentage).toBeCloseTo(84.6, 10);
    expect(r.conversion?.grade).toBe(1.6);
    expect(r.routes?.find((x) => x.id === "studienkolleg")?.status).toBe("yes");
    expect(r.verdicts).toHaveLength(26);
    expect(r.sop).toContain("the CBSE");
    expect(r.sop).toContain("1.6");
  });

  it("sorts verdicts open first", () => {
    const order = { yes: 0, confirm: 1, no: 2 };
    const statuses = assess(base).verdicts.map((v) => order[v.status]);
    expect(statuses).toEqual([...statuses].sort((a, b) => a - b));
  });

  it("leaves invalid rows out and counts them", () => {
    const r = assess({ ...base, subjects: [...marks(80, 70), { name: "X", marks: 120, max: 100 }, { name: "Y", marks: 50, max: NaN }] });
    expect(r.invalidRows).toBe(2);
    expect(r.totals).toEqual({ got: 150, max: 200 });
  });

  it("ignores rows with no marks yet", () => {
    const r = assess({ ...base, subjects: [...marks(90), { name: "Empty", marks: NaN, max: 100 }] });
    expect(r.invalidRows).toBe(0);
    expect(r.percentage).toBe(90);
  });

  it("returns nothing to show before any marks", () => {
    const r = assess({ ...base, subjects: marks().concat({ name: "A", marks: NaN, max: 100 }) });
    expect(r.percentage).toBeNull();
    expect(r.routes).toBeNull();
    expect(r.verdicts).toEqual([]);
  });

  it("flags an overall percentage outside 0 to 100", () => {
    expect(assess({ ...base, mode: "overall", overall: "100.5" }).overallOutOfRange).toBe(true);
    expect(assess({ ...base, mode: "overall", overall: "" }).overallOutOfRange).toBe(false);
    const ok = assess({ ...base, mode: "overall", overall: "71.25" });
    expect(ok.percentage).toBe(71.25);
    expect(ok.totals).toBeNull();
  });

  it("still evaluates routes when the pass mark is invalid, but gives no grade", () => {
    const r = assess({ ...base, nmin: NaN });
    expect(r.nminValid).toBe(false);
    expect(r.conversion).toBeNull();
    expect(r.routes).not.toBeNull();
    expect(r.targets).toEqual([]);
    expect(r.sop).toBe("");
  });

  it("uses a neutral phrase for state boards in the SOP line", () => {
    expect(assess({ ...base, board: "state" }).sop).toContain("through my state board");
  });
});

describe("targets", () => {
  it("rounds marks needed up and never goes negative", () => {
    expect(marksToReach(70, { got: 349, max: 500 })).toBe(1);
    expect(marksToReach(70, { got: 350, max: 500 })).toBe(0);
    expect(marksToReach(70, { got: 348.5, max: 500 })).toBe(2);
  });

  it("uses the exact band thresholds, so 'reached' matches the converted grade", () => {
    const t = gradeTargets(84.6, 33, { got: 423, max: 500 });
    const bands = gradeBands(33);
    expect(t.map((x) => x.id)).toEqual(["g2.5", "aps", "g2", "g1.5", "g1"]);
    expect(t.find((x) => x.id === "g2")!.percentage).toBe(bands.find((b) => b.grade === 2)!.min);
    expect(t.find((x) => x.id === "g2")!.reached).toBe(true);
    const g15 = t.find((x) => x.id === "g1.5")!;
    expect(g15.reached).toBe(false);
    expect(g15.marksToGo).toBe(Math.ceil((g15.percentage / 100) * 500 - 423));
  });

  it("omits marks when only an overall percentage is known", () => {
    expect(gradeTargets(65, 33, null).every((t) => t.marksToGo === null)).toBe(true);
  });
});

describe("targets with uneven totals", () => {
  it("agrees with the converted grade when the percentage is not a whole hundredth", () => {
    // 84.368% converts to 1,6, although the two-decimal band for 1,6 starts at 84.37%.
    expect(bavarian(84.368, 100, 33).grade).toBe(1.6);
    const g16 = gradeTargets(84.368, 33, null, [1.6]).find((t) => t.id === "g1.6")!;
    expect(g16.reached).toBe(true);
  });

  it("counts whole extra marks against the formula", () => {
    // 422/501 = 84.23% (grade 1,7); one more mark gives 84.43% (grade 1,6).
    const g16 = gradeTargets(422 / 5.01, 33, { got: 422, max: 501 }, [1.6]).find((t) => t.id === "g1.6")!;
    expect(g16.reached).toBe(false);
    expect(g16.marksToGo).toBe(1);
  });
});
