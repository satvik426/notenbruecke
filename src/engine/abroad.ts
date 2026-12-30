/**
 * Entry rules for Indian Class XII holders outside Germany. Checked 24 Dec 2026 against:
 *
 * Lithuania
 *  - Non-EU applicants are admitted to non-state-funded, English-taught places by direct application
 *    to the university (KTU admissions; LAMA BPO state-funded rules do not cover them).
 *  - Minimum 60% in each entry subject (VILNIUS TECH, India requirements; KTU asks for over 60%).
 *  - English at B2: IELTS 5.5 or TOEFL 75 at KTU; studies fully in English may replace a test.
 *  - SKVC: apostilled original Class XII certificate with marksheet for India; recognition is free.
 *
 * Italy (MUR procedures for international students, 2026/27 and 2027/28)
 *  - Secondary diploma after at least 12 years of schooling, with a CIMEA statement or a
 *    Declaration of Value, at the university's discretion.
 *  - Pre-enrolment on Universitaly before the visa; visa deadline 31 Oct 2027 for 2027/28.
 *  - Language: Italian at least B2 for Italian-taught programmes (B1 for foundation courses);
 *    a B2 certificate in the teaching language for programmes taught in another language.
 */

import { Subject } from "./bavarian";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

/** "b2" is any B2 certificate (IELTS 5.5); the IELTS steps above it matter in Ireland and the Netherlands. */
export type EnglishProof = "none" | "school" | "b2" | "ielts6" | "ielts65";
export type ItalianLevel = "none" | "B1" | "B2";

export const ENGLISH_PROOFS: EnglishProof[] = ["none", "school", "b2", "ielts6", "ielts65"];
export const ITALIAN_LEVELS: ItalianLevel[] = ["none", "B1", "B2"];

/** True for a B2 certificate or anything higher. */
export const hasB2 = (english: EnglishProof) => english === "b2" || english === "ielts6" || english === "ielts65";

/** Lowest share of the maximum marks Lithuanian universities accept in each entry subject. */
export const LT_SUBJECT_MIN = 60;

export interface SubjectCheck {
  name: string;
  percentage: number;
  ok: boolean;
  /** Whole marks needed to reach the minimum, zero when already there. */
  marksToGo: number;
}

export function subjectChecks(subjects: Subject[], min = LT_SUBJECT_MIN): SubjectCheck[] {
  return subjects.map((s, i) => {
    const percentage = (s.marks / s.max) * 100;
    return {
      name: s.name.trim() || `Subject ${i + 1}`,
      percentage,
      ok: percentage >= min,
      marksToGo: Math.max(0, Math.ceil((min / 100) * s.max - s.marks - 1e-9)),
    };
  });
}

export const list = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function lithuaniaRoutes(checks: SubjectCheck[] | null, english: EnglishProof): Route[] {
  const entry: Route = { id: "lt-entry", title: "English-taught Bachelor's at a Lithuanian university", status: "confirm", reasons: [] };
  if (!checks) {
    entry.reasons.push(`Universities check each entry subject, not your overall score: you need ${LT_SUBJECT_MIN}% or more in each one. Enter your marks subject by subject to check.`);
  } else {
    const low = checks.filter((c) => !c.ok);
    if (low.length === 0) {
      entry.status = "yes";
      entry.reasons.push(`Every subject on your marksheet is at ${LT_SUBJECT_MIN}% or above, the minimum universities set for each entry subject.`);
    } else {
      entry.reasons.push(
        `${list(low.map((c) => c.name))} ${low.length === 1 ? "is" : "are"} below ${LT_SUBJECT_MIN}%. ` +
          "This only matters if your programme counts it as an entry subject, usually mathematics, a science or social science, and English.",
      );
    }
  }
  entry.reasons.push("As an Indian applicant you apply to the university directly and pay tuition. State-funded places are not open to non-EU students.");

  const lang: Route = { id: "lt-english", title: "English at B2", status: "no", reasons: [] };
  if (hasB2(english)) {
    lang.status = "yes";
    lang.reasons.push("A B2 certificate meets the requirement. KTU, for example, asks for IELTS 5.5 or TOEFL iBT 75.");
  } else if (english === "school") {
    lang.status = "confirm";
    lang.reasons.push("If your marksheet or a letter from your school says you studied fully in English, many universities waive the test. Ask yours, or take the online test some offer.");
  } else {
    lang.reasons.push("You need English at B2, for example IELTS 5.5 or TOEFL iBT 75 at KTU.");
  }
  return [entry, lang];
}

export function italyRoutes(english: EnglishProof, italian: ItalianLevel): Route[] {
  const schooling = "Class XII completes 12 years of schooling, which is what Italy requires for a Bachelor's.";

  const en: Route = { id: "it-english", title: "Bachelor's taught in English", status: "no", reasons: [schooling] };
  if (hasB2(english)) {
    en.status = "yes";
    en.reasons.push("Your B2 English certificate covers the language requirement. Some programmes also set an entrance test.");
  } else if (english === "school") {
    en.status = "confirm";
    en.reasons.push("Italian rules let universities rely on a B2 certificate or their own equivalent test, so schooling in English alone may not be enough. Ask the university which it accepts.");
  } else {
    en.reasons.push("You need a B2 English certificate, or a pass in the university's own test covering all four skills.");
  }

  const it: Route = { id: "it-italian", title: "Bachelor's taught in Italian", status: "no", reasons: [schooling] };
  if (italian === "B2") {
    it.status = "yes";
    it.reasons.push("Italian at B2 meets the requirement, and a recognised B2 certificate exempts you from the university's Italian test.");
  } else if (italian === "B1") {
    it.status = "confirm";
    it.reasons.push("Degree programmes need Italian at B2. With B1 you can start with a foundation course, which asks for B1.");
  } else {
    it.reasons.push("Degree programmes taught in Italian need Italian at B2, checked by the university's own test or a recognised certificate.");
  }
  return [en, it];
}

export const open = (routes: Route[], id: Route["id"]) => routes.find((r) => r.id === id)?.status !== "no";

export function lithuaniaSteps(checks: SubjectCheck[] | null, english: EnglishProof): Step[] {
  const steps: Step[] = [];
  const low = checks?.filter((c) => !c.ok) ?? [];
  if (low.length) {
    steps.push({
      title: "Check which subjects your programme counts",
      detail: `Each programme names its entry subjects. If ${list(low.map((c) => c.name))} ${low.length === 1 ? "is" : "are"} among them, ask whether an improvement exam result is accepted.`,
    });
  }
  if (!hasB2(english)) {
    steps.push({
      title: english === "school" ? "Confirm your English waiver" : "Get English to B2",
      detail: english === "school"
        ? "Ask your university whether a school letter confirming English-medium study replaces a test."
        : "IELTS 5.5 or TOEFL iBT 75 meets KTU's requirement. Check the score your programme asks for.",
    });
  }
  steps.push(
    {
      title: "Get your Class XII certificate apostilled",
      detail: "Lithuania asks Indian applicants for the apostilled original Class XII certificate with marksheet. The apostille comes from the Ministry of External Affairs.",
    },
    {
      title: "Apply to the university directly",
      detail: "Each university sets its own dates and fees. KTU, for example, takes applications for autumn 2027 until 1 June 2027.",
    },
  );
  return steps;
}

export function italySteps(routes: Route[], english: EnglishProof, italian: ItalianLevel): Step[] {
  const steps: Step[] = [];
  if (!open(routes, "it-english") && !open(routes, "it-italian")) {
    steps.push({
      title: "Get a B2 language certificate",
      detail: english === "none" && italian === "none"
        ? "English at B2 opens English-taught programmes; Italian at B2 opens the rest."
        : "Reach B2 in the language your programme is taught in.",
    });
  }
  steps.push(
    {
      title: "Choose programmes and check their entrance tests",
      detail: "Each university publishes its own pre-enrolment deadline, number of places and any entrance test. Find the programme on Universitaly.",
    },
    {
      title: "Get your Class XII certificate attested and apostilled",
      detail: "Attestation by the competent education department, then an apostille from the Ministry of External Affairs (or online through e-Sanad).",
    },
    {
      title: "Ask for a Declaration of Value or a CIMEA statement",
      detail: "Your university decides which one it wants. The Declaration of Value comes from the Italian consulate that covers your state.",
    },
    {
      title: "Pre-enrol on Universitaly, then apply for the visa",
      detail: "Only a pre-enrolment your university has validated lets you apply for a study visa. For 2027/28 the visa deadline is 31 October 2027, and universities may set earlier dates.",
    },
  );
  return steps;
}

export const NIOS_CHECK = (country: string): DocItem => ({
  id: "nios-confirm",
  stage: "Recognition",
  label: "Written confirmation that your university accepts a NIOS certificate",
  hint: `Open-school certificates are sometimes questioned. Ask before you pay any fee in ${country}.`,
});

export function lithuaniaDocs(board: BoardId, english: EnglishProof): DocItem[] {
  const docs: DocItem[] = [
    { id: "lt-class10", stage: "Recognition", label: "Class X certificate with marksheet" },
    { id: "lt-class12", stage: "Recognition", label: "Apostilled original Class XII certificate with marksheet", hint: "Apostille from the Ministry of External Affairs. SKVC lists this for Indian applicants." },
    { id: "lt-recognition", stage: "Recognition", label: "Recognition decision from SKVC or your university", hint: "Free at SKVC and usually reviewed within 15 working days. Many universities handle it themselves." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Lithuania"));
  docs.push(
    { id: "lt-passport", stage: "Application", label: "Passport copy" },
    english === "school"
      ? { id: "lt-english-letter", stage: "Application", label: "School letter confirming you studied fully in English", hint: "Only where your university accepts it instead of a test." }
      : { id: "lt-english", stage: "Application", label: "English certificate at B2, for example IELTS 5.5" },
  );
  return docs;
}

export function italyDocs(board: BoardId, routes: Route[]): DocItem[] {
  const docs: DocItem[] = [
    { id: "it-class12", stage: "Recognition", label: "Class XII certificate and marksheet, attested and apostilled", hint: "Apostille from the Ministry of External Affairs, or online through e-Sanad." },
    { id: "it-dov", stage: "Recognition", label: "Declaration of Value or a CIMEA statement of comparability", hint: "Your university decides which one it accepts." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Italy"));
  docs.push(
    { id: "it-passport", stage: "Application", label: "Passport copy and a passport-size photo" },
    {
      id: "it-language", stage: "Application",
      label: open(routes, "it-italian") && !open(routes, "it-english") ? "Italian certificate at B2" : "B2 certificate in the language your programme is taught in",
    },
    { id: "it-universitaly", stage: "Application", label: "Universitaly pre-enrolment, validated by your university", hint: "You need it before you can apply for a study visa." },
  );
  return docs;
}
