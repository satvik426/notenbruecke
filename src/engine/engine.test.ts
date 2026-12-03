import { describe, expect, it } from "vitest";
import { bavarian, overallPercentage, percentageForGrade, truncateOneDecimal } from "./bavarian";
import { evaluateRoutes, evaluateUniversity, Profile } from "./eligibility";
import { requiredDocuments } from "./documents";
import { UNIVERSITIES, STUDIENKOLLEGS } from "./universities";

const uni = (id: string) => UNIVERSITIES.find((u) => u.id === id)!;
const base: Profile = { percentage: 85, field: "tech", jeeAdvanced: false, oneYearDone: false, oneYearField: "tech", german: "B2" };

describe("bavarian formula", () => {
  it("gives 1.0 at full marks and 4.0 at the pass mark", () => {
    expect(bavarian(100).grade).toBe(1);
    expect(bavarian(33).grade).toBe(4);
  });

  it("truncates instead of rounding (KMK 4(4))", () => {
    // 90%: 1 + 3*10/67 = 1.4477... -> 1.4, not 1.4 rounded from 1.45
    expect(bavarian(90).grade).toBe(1.4);
    // 85%: 1 + 3*15/67 = 1.6716... -> 1.6 (rounding would give 1.7)
    expect(bavarian(85).grade).toBe(1.6);
    expect(truncateOneDecimal(2.99999999999)).toBe(3);
  });

  it("respects a custom pass mark", () => {
    // ISC-style Nmin 35: 1 + 3*25/65 = 2.1538 -> 2.1
    expect(bavarian(75, 100, 35).grade).toBe(2.1);
  });

  it("returns no grade below the pass mark", () => {
    const r = bavarian(30);
    expect(r.passed).toBe(false);
    expect(r.grade).toBeNull();
  });

  it("rejects impossible inputs", () => {
    expect(() => bavarian(101)).toThrow();
    expect(() => bavarian(50, 33, 33)).toThrow();
  });

  it("averages by total marks, ignoring invalid rows", () => {
    expect(overallPercentage([{ name: "a", marks: 80, max: 100 }, { name: "b", marks: 30, max: 50 }])).toBeCloseTo(73.333, 2);
    expect(overallPercentage([{ name: "bad", marks: 120, max: 100 }])).toBeNull();
  });

  it("inverts cleanly", () => {
    expect(percentageForGrade(1)).toBe(100);
    expect(percentageForGrade(4)).toBe(33);
  });
});

describe("routes", () => {
  it("blocks every standard route under 70%", () => {
    const r = evaluateRoutes({ ...base, percentage: 69.99, oneYearDone: true });
    expect(r.find((x) => x.id === "studienkolleg")!.status).toBe("no");
    expect(r.find((x) => x.id === "oneyear")!.status).toBe("no");
  });

  it("allows Studienkolleg at exactly 70% with German B1+", () => {
    expect(evaluateRoutes({ ...base, percentage: 70 })[0].status).toBe("yes");
  });

  it("flags missing German for Studienkolleg", () => {
    expect(evaluateRoutes({ ...base, german: "A2" })[0].status).toBe("confirm");
  });

  it("restricts the one-year route to the studied field", () => {
    const r = evaluateRoutes({ ...base, oneYearDone: true, oneYearField: "biz" });
    expect(r.find((x) => x.id === "oneyear")!.status).toBe("confirm");
  });

  it("only opens JEE for technical fields, and asks to confirm", () => {
    expect(evaluateRoutes({ ...base, jeeAdvanced: true }).find((x) => x.id === "jee")!.status).toBe("confirm");
    expect(evaluateRoutes({ ...base, jeeAdvanced: true, field: "biz" }).find((x) => x.id === "jee")!.status).toBe("no");
  });
});

describe("university verdicts", () => {
  it("routes TUM tech applicants through Studienkolleg München T course", () => {
    const v = evaluateUniversity(uni("tum"), base, evaluateRoutes(base));
    expect(v.status).toBe("yes");
    expect(v.route).toContain("T course");
  });

  it("sends medicine applicants elsewhere when the Studienkolleg lacks an M course", () => {
    const p = { ...base, field: "med" as const };
    const v = evaluateUniversity(uni("kit"), p, evaluateRoutes(p));
    expect(v.status).toBe("confirm");
    expect(v.route).toBe("Studienkolleg in another city");
  });

  it("accepts the TI course for universities of applied sciences", () => {
    const v = evaluateUniversity(uni("coburg"), base, evaluateRoutes(base));
    expect(v.route).toContain("TI course");
  });

  it("notes states without a Studienkolleg", () => {
    const v = evaluateUniversity(uni("bremen"), base, evaluateRoutes(base));
    expect(v.route).toBe("Studienkolleg in another state");
  });

  it("prefers direct entry after a completed year in the same field", () => {
    const p = { ...base, oneYearDone: true };
    expect(evaluateUniversity(uni("rwth"), p, evaluateRoutes(p)).route).toBe("Direct application");
  });

  it("prefers a clean Studienkolleg route over an unconfirmed JEE route", () => {
    const p = { ...base, jeeAdvanced: true };
    expect(evaluateUniversity(uni("tum"), p, evaluateRoutes(p)).status).toBe("yes");
  });

  it("says no when nothing is open", () => {
    const p = { ...base, percentage: 60 };
    expect(evaluateUniversity(uni("tum"), p, evaluateRoutes(p)).status).toBe("no");
  });

  it("references only known Studienkollegs", () => {
    const ids = new Set(STUDIENKOLLEGS.map((s) => s.id));
    for (const u of UNIVERSITIES) if (u.studienkolleg) expect(ids.has(u.studienkolleg)).toBe(true);
  });
});

describe("documents", () => {
  it("adds NIOS and JEE documents when relevant", () => {
    const p = { ...base, jeeAdvanced: true };
    const ids = requiredDocuments("nios", evaluateRoutes(p)).map((d) => d.id);
    expect(ids).toContain("nios-consolidated");
    expect(ids).toContain("jee-adv");
    expect(ids).not.toContain("sem-marks");
  });
});

import { nextSteps } from "./nextSteps";

describe("next steps", () => {
  it("stops at raising marks when under 70% without JEE", () => {
    const p = { ...base, percentage: 65 };
    const steps = nextSteps(p, evaluateRoutes(p), 25);
    expect(steps).toHaveLength(1);
    expect(steps[0].detail).toContain("25 more marks");
  });

  it("puts German before APS when German is missing", () => {
    const p = { ...base, german: "A2" as const };
    const titles = nextSteps(p, evaluateRoutes(p), null).map((s) => s.title);
    expect(titles[0]).toContain("German");
    expect(titles).toContain("Apply for APS verification");
    expect(titles.at(-1)).toContain("T course");
  });

  it("skips German and Studienkolleg after a completed same-field year", () => {
    const p = { ...base, german: "none" as const, oneYearDone: true };
    const titles = nextSteps(p, evaluateRoutes(p), null).map((s) => s.title);
    expect(titles.some((t) => t.includes("German"))).toBe(false);
    expect(titles.at(-1)).toContain("grade cut-off");
  });
});

import { gradeBands } from "./bavarian";

describe("grade bands", () => {
  it("covers 1.0 to 4.0 contiguously for a 33% pass mark", () => {
    const bands = gradeBands(33);
    expect(bands[0]).toEqual({ grade: 1, min: 97.77, max: 100 });
    expect(bands.at(-1)).toEqual({ grade: 4, min: 33, max: 33 });
    expect(bands).toHaveLength(31);
    for (let i = 1; i < bands.length; i++) {
      expect(Math.round((bands[i - 1].min - 0.01) * 100) / 100).toBe(bands[i].max);
    }
  });

  it("agrees with the single conversion", () => {
    const band = gradeBands(33).find((b) => b.grade === 1.6)!;
    expect(band.min).toBeLessThanOrEqual(85);
    expect(band.max).toBeGreaterThanOrEqual(85);
  });
});
