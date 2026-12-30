/**
 * Entry rules for Indian Class XII holders in Ireland. Checked 30 Dec 2026 against each university's own
 * India page. There is no national rule: every university publishes its own minimum, and competitive
 * courses ask for more. Non-EU applicants apply to the university directly, not through the CAO.
 *
 *  - Galway: Class XII 65% (Band I) to 85% (Band V), foundation from 50%, DigiLocker verification.
 *  - Limerick: combined average of 70% across Class X and XII.
 *  - Maynooth: from 70%, best five subjects.
 *  - TU Dublin: 70% for CBSE and ISC; state boards vary (West Bengal 58, Maharashtra and Gujarat 75, most others 80).
 *  - UCD: from 70%, best five subjects; the published figures cover CBSE and CISCE only.
 *  - UCC: from 75%, best five subjects (page dated January 2020).
 *  - Trinity: overall 80 to 85% in six subjects. DCU: 80%.
 *  - No page names NIOS, so an open-school result is never reported as settled.
 */

import { EnglishProof, list, NIOS_CHECK } from "./abroad";
import { Subject } from "./bavarian";
import { bestFive, markIn, percentOf } from "./bestFive";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";
import { marksToReach, Target, Totals } from "./targets";

/** Class XII share that Galway and TU Dublin ask for before a foundation year. */
export const IE_FOUNDATION_MIN = 50;

interface IrishMinimum {
  id: string;
  name: string;
  min: number;
  /** Averages the best five subjects instead of the whole marksheet. */
  five?: boolean;
  /** Set where the figure for state boards differs; null where the university publishes none. */
  state?: number | null;
}

const MINIMUMS: IrishMinimum[] = [
  { id: "ie-galway", name: "University of Galway", min: 65 },
  { id: "ie-limerick", name: "University of Limerick (Class X and XII combined)", min: 70 },
  { id: "ie-maynooth", name: "Maynooth University (best five)", min: 70, five: true },
  { id: "ie-tud", name: "TU Dublin", min: 70, state: 80 },
  { id: "ie-ucd", name: "University College Dublin (best five)", min: 70, five: true, state: null },
  { id: "ie-ucc", name: "University College Cork (best five)", min: 75, five: true },
  { id: "ie-dcu", name: "Dublin City University", min: 80 },
  { id: "ie-tcd", name: "Trinity College Dublin (six subjects)", min: 80 },
];

/** Each university's lowest published minimum, with the marks still needed across the subjects it counts. */
export function irelandTargets(percentage: number, totals: Totals | null, subjects: Subject[], board: BoardId): Target[] {
  const five = bestFive(subjects);
  return MINIMUMS.flatMap((u): Target[] => {
    const min = board === "state" && u.state !== undefined ? u.state : u.min;
    if (min === null) return [];
    const counted = (u.five && five) || totals;
    return [{
      id: u.id, label: u.name, percentage: min,
      reached: (counted ? percentOf(counted) : percentage) >= min - 1e-9,
      marksToGo: counted ? marksToReach(min, counted) : null,
    }];
  }).sort((a, b) => a.percentage - b.percentage);
}

const NIOS_NOTE = "None of the Irish universities we checked names NIOS among its recognised boards. Get the admissions office to confirm in writing before you pay an application fee.";

export function irelandRoutes(percentage: number, targets: Target[], subjects: Subject[], board: BoardId, english: EnglishProof): Route[] {
  const nios = board === "nios";
  const reached = targets.filter((t) => t.reached);
  const lowest = targets[0];

  const entry: Route = { id: "ie-entry", title: "Direct entry to an honours Bachelor's", status: "no", reasons: [] };
  if (reached.length) {
    entry.status = nios ? "confirm" : "yes";
    entry.reasons.push(
      `Your marks reach the lowest published minimum at ${reached.length} of the ${targets.length} universities listed below. ` +
        "Competitive courses ask for more, and many set their own mark for mathematics or a science.",
    );
  } else {
    entry.reasons.push(`The lowest published minimum is ${lowest.percentage}% at the ${lowest.label}. You have ${percentage.toFixed(2)}% overall.`);
  }
  if (nios) entry.reasons.push(NIOS_NOTE);
  if (board === "state") entry.reasons.push("Minimums for state boards differ. TU Dublin, for example, asks for 58% from West Bengal, 75% from Maharashtra or Gujarat and 80% from most others.");

  const foundation: Route = { id: "ie-foundation", title: "Foundation year, then a Bachelor's", status: "no", reasons: [] };
  if (percentage >= IE_FOUNDATION_MIN) {
    foundation.status = nios ? "confirm" : "yes";
    foundation.reasons.push(`Galway and TU Dublin take ${IE_FOUNDATION_MIN}% in Class XII for the foundation route. It adds a year and its own fees.`);
  } else {
    foundation.reasons.push(`Galway and TU Dublin ask for ${IE_FOUNDATION_MIN}% in Class XII before a foundation year.`);
  }

  const lang: Route = { id: "ie-english", title: "English requirement", status: "no", reasons: [] };
  const mark = board === "cbse" || board === "cisce" ? markIn(subjects, /^\s*english\b/i) : null;
  if (english === "ielts65") {
    lang.status = "yes";
    lang.reasons.push("IELTS 6.5 with at least 6.0 in every part meets the usual requirement at Galway, UCC and Trinity.");
  } else if (mark !== null && mark >= 80) {
    lang.status = "yes";
    lang.reasons.push(`Your ${mark.toFixed(0)}% in English can replace a test at UCD, which accepts 80% from CBSE or ISC. Other universities may still ask for IELTS.`);
  } else if (english === "ielts6") {
    lang.status = "confirm";
    lang.reasons.push("TU Dublin accepts IELTS 6.0 with 6.0 in every part. Galway, UCC and Trinity ask for 6.5.");
  } else if (mark !== null && mark >= 70) {
    lang.status = "confirm";
    lang.reasons.push(`Galway accepts 70% in Class XII English from CBSE or ISC, but not from applicants in many northern, eastern and western states. You have ${mark.toFixed(0)}%.`);
  } else if (english === "school") {
    lang.status = "confirm";
    lang.reasons.push("TU Dublin may accept proof that you took your school-leaving exams in English. Most others want a test or a set mark in Class XII English.");
  } else {
    lang.reasons.push("Plan for IELTS 6.5 with 6.0 in every part. TU Dublin accepts 6.0. UCD accepts 80% in CBSE or ISC English instead of a test.");
  }
  return [entry, foundation, lang];
}

export function irelandSteps(routes: Route[], targets: Target[], board: BoardId): Step[] {
  const status = (id: Route["id"]) => routes.find((r) => r.id === id)!.status;
  const steps: Step[] = [];
  if (board === "nios") {
    steps.push({ title: "Ask each university whether it accepts NIOS", detail: "Their India pages name CBSE, CISCE and state boards. Email the international office and keep the reply." });
  }
  if (status("ie-entry") === "no") {
    steps.push({
      title: status("ie-foundation") === "no" ? "Raise your Class XII score" : "Compare a foundation year with an improvement exam",
      detail: `First-year entry starts at ${targets[0].percentage}%. A foundation year starts at ${IE_FOUNDATION_MIN}%.`,
    });
  }
  if (status("ie-english") !== "yes") {
    steps.push({ title: "Settle your English proof", detail: "Take IELTS Academic, aiming for 6.5 with 6.0 in every part, in one sitting. Results count for two years." });
  }
  const open = targets.filter((t) => t.reached).map((t) => t.label.replace(/ \(.*/, ""));
  steps.push(
    {
      title: "Check the mark your course sets for mathematics and science",
      detail: open.length ? `Start with ${list(open.slice(0, 3))}. Each course page lists its own subject marks.` : "Each course page lists its own subject marks.",
    },
    { title: "Apply to each university directly", detail: "As a non-EU applicant you use the university's own form, not the CAO. Each one sets its own dates, so apply early." },
    { title: "Get your marksheet verified on DigiLocker", detail: "Galway asks for an official DigiLocker verification of Class XII results." },
    { title: "Accept an offer, then apply for the study visa", detail: "Check the current fee, funds and insurance rules on irishimmigration.ie before you pay a deposit." },
  );
  return steps;
}

export function irelandDocs(board: BoardId): DocItem[] {
  const docs: DocItem[] = [
    { id: "ie-class10", stage: "Recognition", label: "Class X certificate and marksheet", hint: "UCC, Maynooth and Limerick ask for Class X results as well." },
    { id: "ie-class12", stage: "Recognition", label: "Class XII certificate and marksheet" },
    { id: "ie-digilocker", stage: "Recognition", label: "DigiLocker verification of your Class XII result", hint: "Required by the University of Galway." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Ireland"));
  docs.push(
    { id: "ie-passport", stage: "Application", label: "Passport copy" },
    { id: "ie-english", stage: "Application", label: "IELTS result, or a Class XII English mark the university accepts" },
    { id: "ie-statement", stage: "Application", label: "Personal statement, where the course asks for one" },
  );
  return docs;
}
