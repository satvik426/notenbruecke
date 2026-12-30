import { describe, expect, it } from "vitest";
import { assess, AssessInput } from "./assess";
import { bavarian, gradeBands } from "./bavarian";
import { BOARDS } from "./boards";
import { COUNTRIES } from "./countries";
import { gradeTargets, marksToReach } from "./targets";

const marks = (...values: number[]) => values.map((m, i) => ({ name: `S${i}`, marks: m, max: 100 }));

const base: AssessInput = {
  country: "de", english: "none", italian: "none", french: "none", topGrades: "unsure",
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

describe("Lithuania", () => {
  const lt: AssessInput = { ...base, country: "lt" };

  it("opens entry when every subject is at 60% or more", () => {
    const r = assess({ ...lt, english: "b2" });
    expect(r.routes?.map((x) => x.status)).toEqual(["yes", "yes"]);
    expect(r.verdicts).toEqual([]);
    expect(r.conversion?.grade).toBe(1.6);
    expect(r.sop).toContain("Lithuania");
  });

  it("names subjects below 60% and counts the marks they need", () => {
    const r = assess({ ...lt, subjects: [{ name: "Maths", marks: 55, max: 100 }, { name: "English", marks: 80, max: 100 }] });
    expect(r.routes?.[0].status).toBe("confirm");
    expect(r.routes?.[0].reasons[0]).toContain("Maths is below 60%");
    expect(r.subjectChecks?.find((c) => c.name === "Maths")?.marksToGo).toBe(5);
    expect(r.steps[0].title).toBe("Check which subjects your programme counts");
  });

  it("asks for subject marks when only an overall percentage is known", () => {
    const r = assess({ ...lt, mode: "overall", overall: "75" });
    expect(r.subjectChecks).toBeNull();
    expect(r.routes?.[0].status).toBe("confirm");
  });

  it("treats English-medium schooling as a condition, not a pass", () => {
    expect(assess({ ...lt, english: "school" }).routes?.[1].status).toBe("confirm");
    expect(assess({ ...lt, english: "none" }).routes?.[1].status).toBe("no");
  });
});

describe("Italy", () => {
  const it_: AssessInput = { ...base, country: "it" };

  it("opens English-taught programmes with B2 English", () => {
    const r = assess({ ...it_, english: "b2" });
    expect(r.routes?.find((x) => x.id === "it-english")?.status).toBe("yes");
    expect(r.routes?.find((x) => x.id === "it-italian")?.status).toBe("no");
  });

  it("points B1 Italian to a foundation course", () => {
    const r = assess({ ...it_, italian: "B1" });
    expect(r.routes?.find((x) => x.id === "it-italian")?.status).toBe("confirm");
  });

  it("starts the plan with a language certificate when no route is open", () => {
    const r = assess(it_);
    expect(r.steps[0].title).toBe("Get a B2 language certificate");
    expect(r.docs.some((d) => d.id === "it-universitaly")).toBe(true);
  });

  it("adds a NIOS acceptance check for open-school students", () => {
    expect(assess({ ...it_, board: "nios" }).docs.some((d) => d.id === "nios-confirm")).toBe(true);
  });
});

const statusOf = (input: AssessInput) =>
  Object.fromEntries(assess(input).routes!.map((r) => [r.id, r.status]));

describe("Ireland", () => {
  const ie: AssessInput = { ...base, country: "ie" };
  const target = (input: AssessInput, id: string) => assess(input).targets.find((t) => t.id === id);

  it("lists each university's lowest minimum and what is reached", () => {
    const r = assess({ ...ie, subjects: marks(72, 72, 72, 72, 72) });
    expect(r.targets).toHaveLength(8);
    expect(r.targets.filter((t) => t.reached).map((t) => t.id).sort())
      .toEqual(["ie-galway", "ie-limerick", "ie-maynooth", "ie-tud", "ie-ucd"]);
    expect(target({ ...ie, subjects: marks(72, 72, 72, 72, 72) }, "ie-ucc")?.marksToGo).toBe(15);
    expect(r.routes?.[0].status).toBe("yes");
  });

  it("uses the best five only where the university does", () => {
    // Best five average 80%, all six 73.33%.
    const input = { ...ie, subjects: marks(80, 80, 80, 80, 80, 40) };
    expect(target(input, "ie-ucc")?.reached).toBe(true);
    expect(target(input, "ie-dcu")?.reached).toBe(false);
  });

  it("applies the state board figures and leaves out universities that publish none", () => {
    const input = { ...ie, board: "state" as const, subjects: marks(75, 75, 75, 75, 75) };
    expect(target(input, "ie-tud")).toMatchObject({ percentage: 80, reached: false });
    expect(target(input, "ie-ucd")).toBeUndefined();
  });

  it("never reports a NIOS result as settled", () => {
    const s = statusOf({ ...ie, board: "nios", subjects: marks(95, 95, 95, 95, 95), english: "ielts65" });
    expect([s["ie-entry"], s["ie-foundation"]]).toEqual(["confirm", "confirm"]);
  });

  it("offers a foundation year from 50% and nothing below", () => {
    expect(statusOf({ ...ie, mode: "overall", overall: "55" })).toMatchObject({ "ie-entry": "no", "ie-foundation": "yes" });
    expect(statusOf({ ...ie, mode: "overall", overall: "49" })).toMatchObject({ "ie-entry": "no", "ie-foundation": "no" });
  });

  it("reads English from a test or from the Class XII paper", () => {
    const english = (english: AssessInput["english"], mark: number, board: AssessInput["board"] = "cbse") =>
      statusOf({ ...ie, board, english, subjects: [{ name: "English Core", marks: mark, max: 100 }, ...marks(80, 80, 80, 80)] })["ie-english"];
    expect(english("ielts65", 50)).toBe("yes");
    expect(english("ielts6", 50)).toBe("confirm");
    expect(english("b2", 50)).toBe("no");
    expect(english("none", 80)).toBe("yes");
    expect(english("none", 72)).toBe("confirm");
    expect(english("none", 95, "state")).toBe("no");
  });
});

describe("Netherlands", () => {
  const nl: AssessInput = { ...base, country: "nl" };

  it("opens applied sciences with a pass in five subjects", () => {
    expect(statusOf({ ...nl, subjects: marks(40, 40, 40, 40, 40) })["nl-hbo"]).toBe("yes");
    expect(statusOf({ ...nl, subjects: marks(40, 40, 40, 40, 30) })["nl-hbo"]).toBe("no");
    expect(statusOf({ ...nl, subjects: marks(90, 90, 90, 90) })["nl-hbo"]).toBe("confirm");
    expect(statusOf({ ...nl, mode: "overall", overall: "80" })["nl-hbo"]).toBe("confirm");
  });

  it("asks CBSE students for letter grades instead of reading marks", () => {
    const high = { ...nl, subjects: marks(95, 95, 95, 95, 95) };
    expect(statusOf(high)["nl-wo"]).toBe("confirm");
    expect(statusOf({ ...high, topGrades: "yes" })["nl-wo"]).toBe("yes");
    expect(statusOf({ ...high, topGrades: "no" })["nl-wo"]).toBe("no");
  });

  it("keeps NIOS at confirm even with the right grades", () => {
    expect(statusOf({ ...nl, board: "nios", topGrades: "yes" })["nl-wo"]).toBe("confirm");
  });

  it("checks the ISC average of the best five at 75%", () => {
    const isc = { ...nl, board: "cisce" as const };
    expect(statusOf({ ...isc, subjects: marks(75, 75, 75, 75, 75, 40) })["nl-wo"]).toBe("yes");
    expect(statusOf({ ...isc, subjects: marks(75, 75, 75, 75, 74) })["nl-wo"]).toBe("no");
    const uneven = assess({ ...isc, subjects: marks(95, 95, 80, 70, 70) }).routes?.find((r) => r.id === "nl-wo");
    expect(uneven?.status).toBe("yes");
    expect(uneven?.reasons.join(" ")).toContain("in each of the five");
  });

  it("puts state boards one level below research universities", () => {
    expect(statusOf({ ...nl, board: "state", subjects: marks(90, 90, 90, 90, 90) })["nl-wo"]).toBe("confirm");
    expect(statusOf({ ...nl, board: "state", subjects: marks(60, 60, 60, 60, 60) })["nl-wo"]).toBe("no");
  });

  it("needs IELTS 6.0, so 5.5 is not enough", () => {
    expect(statusOf({ ...nl, english: "b2" })["nl-english"]).toBe("no");
    expect(statusOf({ ...nl, english: "ielts6" })["nl-english"]).toBe("yes");
  });

  it("falls back to the board's pass mark when the German one was cleared", () => {
    expect(statusOf({ ...nl, nmin: NaN, subjects: marks(40, 40, 40, 40, 40) })["nl-hbo"]).toBe("yes");
  });
});

describe("France", () => {
  const fr: AssessInput = { ...base, country: "fr" };

  it("needs French for the Licence but not for programmes in English", () => {
    expect(statusOf(fr)).toEqual({ "fr-licence": "no", "fr-english": "confirm" });
    expect(statusOf({ ...fr, french: "B1", english: "b2" })).toEqual({ "fr-licence": "confirm", "fr-english": "yes" });
    expect(statusOf({ ...fr, french: "B2" })["fr-licence"]).toBe("yes");
  });

  it("asks for a sworn translation only when the Licence is open", () => {
    const has = (input: AssessInput) => assess(input).docs.some((d) => d.id === "fr-translation");
    expect(has(fr)).toBe(false);
    expect(has({ ...fr, french: "B2" })).toBe(true);
  });

  it("closes every route below the pass mark", () => {
    expect(statusOf({ ...fr, french: "B2", english: "b2", mode: "overall", overall: "30" })).toEqual({ "fr-licence": "no", "fr-english": "no" });
  });
});

describe("Poland", () => {
  const pl: AssessInput = { ...base, country: "pl" };

  it("accepts a B2 certificate but not a school letter", () => {
    expect(statusOf({ ...pl, english: "b2" })["pl-english"]).toBe("yes");
    expect(statusOf({ ...pl, english: "school" })["pl-english"]).toBe("no");
  });

  it("always asks for the entrance exam and the NAWA statement", () => {
    const r = assess({ ...pl, english: "b2" });
    expect(r.routes?.find((x) => x.id === "pl-exam")?.status).toBe("confirm");
    expect(r.docs.some((d) => d.id === "pl-nawa")).toBe(true);
  });
});

describe("Austria", () => {
  const at: AssessInput = { ...base, country: "at" };

  it("applies 70% overall and 50% in each subject", () => {
    expect(statusOf(at)["at-entry"]).toBe("yes");
    expect(statusOf({ ...at, subjects: marks(95, 95, 95, 95, 45) })["at-entry"]).toBe("confirm");
    expect(statusOf({ ...at, mode: "overall", overall: "70" })["at-entry"]).toBe("confirm");
    expect(statusOf({ ...at, mode: "overall", overall: "69.99" })["at-entry"]).toBe("no");
  });

  it("asks for the competence check and grades German from A2 to C1", () => {
    expect(statusOf(at)["at-check"]).toBe("confirm");
    const german = (german: AssessInput["german"]) => statusOf({ ...at, german })["at-german"];
    expect([german("A1"), german("A2"), german("B2"), german("C1")]).toEqual(["no", "confirm", "confirm", "yes"]);
  });
});

describe("Hungary", () => {
  const named = (...values: number[]) => ["English", "Mathematics", "Physics", "Chemistry", "Biology"].map((name, i) => ({ name, marks: values[i], max: 100 }));
  const hu: AssessInput = { ...base, country: "hu", subjects: named(80, 80, 80, 80, 80) };

  it("accepts NIOS like the other boards", () => {
    for (const { id: board } of BOARDS) expect(statusOf({ ...hu, board })["hu-entry"]).toBe("yes");
  });

  it("needs mathematics among five subjects", () => {
    expect(statusOf({ ...hu, subjects: marks(80, 80, 80, 80, 80) })["hu-entry"]).toBe("confirm");
  });

  it("shows the scholarship from 60%, never as settled", () => {
    expect(statusOf(hu)["hu-scholarship"]).toBe("confirm");
    expect(statusOf({ ...hu, mode: "overall", overall: "59.9" })["hu-scholarship"]).toBe("no");
    expect(assess({ ...hu, mode: "overall", overall: "59.9" }).docs.some((d) => d.id === "hu-ugc")).toBe(false);
  });
});

describe("Sweden", () => {
  const se: AssessInput = { ...base, country: "se", subjects: [{ name: "English Core", marks: 60, max: 100 }, { name: "Mathematics", marks: 60, max: 100 }] };

  it("takes the English paper of CBSE and ISC instead of a test", () => {
    expect(statusOf(se)).toEqual({ "se-entry": "yes", "se-english": "yes" });
    expect(statusOf({ ...se, board: "cisce" })["se-english"]).toBe("yes");
    expect(statusOf({ ...se, board: "state" })["se-english"]).toBe("no");
    expect(statusOf({ ...se, board: "state", english: "school" })["se-english"]).toBe("confirm");
  });

  it("wants IELTS 6.5, not 6.0", () => {
    expect(statusOf({ ...se, board: "nios", english: "ielts6" })["se-english"]).toBe("no");
    expect(statusOf({ ...se, board: "nios", english: "ielts65" })["se-english"]).toBe("yes");
  });

  it("asks for a pass in mathematics", () => {
    expect(statusOf({ ...se, subjects: [{ name: "English", marks: 60, max: 100 }] })["se-entry"]).toBe("confirm");
    expect(statusOf({ ...se, subjects: [{ name: "Maths", marks: 20, max: 100 }, { name: "English", marks: 90, max: 100 }] })["se-entry"]).toBe("confirm");
  });
});

describe("Finland", () => {
  const fi: AssessInput = { ...base, country: "fi", subjects: [{ name: "Mathematics", marks: 62, max: 100 }, { name: "Physics", marks: 60, max: 100 }] };

  it("uses 60% for CBSE and ISC and 80% for state boards", () => {
    expect(statusOf(fi)["fi-marks"]).toBe("yes");
    expect(statusOf({ ...fi, board: "state" })["fi-marks"]).toBe("no");
    expect(statusOf({ ...fi, board: "state", subjects: [{ name: "Economics", marks: 85, max: 100 }] })["fi-marks"]).toBe("yes");
  });

  it("needs mathematics or economics for that route", () => {
    expect(statusOf({ ...fi, subjects: marks(90, 90) })["fi-marks"]).toBe("confirm");
    expect(statusOf({ ...fi, subjects: [{ name: "Mathematics", marks: 50, max: 100 }, { name: "Physics", marks: 95, max: 100 }] })["fi-marks"]).toBe("no");
  });

  it("opens the joint exam with a pass and refuses a school letter as English proof", () => {
    expect(statusOf({ ...fi, mode: "overall", overall: "40" })["fi-exam"]).toBe("yes");
    expect(statusOf({ ...fi, board: "nios" })["fi-exam"]).toBe("confirm");
    expect(statusOf({ ...fi, english: "school" })["fi-english"]).toBe("no");
  });
});

describe("every country", () => {
  it("gives routes, steps, documents and no duplicate ids, for every board and an overall percentage", () => {
    for (const { id: country, phrase } of COUNTRIES) {
      for (const { id: board } of BOARDS) {
        for (const mode of ["subjects", "overall"] as const) {
          const r = assess({ ...base, country, board, mode, overall: "72" });
          expect(r.routes!.length).toBeGreaterThan(0);
          expect(r.steps.length).toBeGreaterThan(0);
          expect(new Set(r.docs.map((d) => d.id)).size).toBe(r.docs.length);
          for (const route of r.routes!) expect(route.reasons.length).toBeGreaterThan(0);
          if (country !== "de") expect(r.sop).toContain(phrase);
        }
      }
    }
  });
});
