/**
 * Entry rules for Indian Class XII holders in the Netherlands. Checked 30 Dec 2026 against:
 *
 *  - Nuffic, India: a pass in 5 relevant subjects compares to HAVO (universities of applied sciences).
 *    VWO (research universities) needs, in 5 relevant subjects: CBSE grades A1, A2 or B1; ISC an average
 *    of 75%; NIOS grades A, B or C. A state board certificate compares to HAVO only.
 *  - Radboud, Groningen, TU Delft and Maastricht (2027/28 lists) follow this. Only Maastricht's list names
 *    NIOS. Maastricht also takes a Board of Intermediate Education certificate at 75%.
 *  - CBSE letter grades are ranks (A1 is the top eighth of passed candidates), so they cannot be worked out
 *    from marks. The form asks for them instead. The same goes for NIOS, whose bands we could not confirm
 *    on an official page.
 *  - English: IELTS 6.0 at Saxion, HAN, BUas and The Hague.
 *  - Deadlines: 15 January (numerus fixus) and 1 May nationally; many set 1 April for students who need a visa.
 */

import { EnglishProof, NIOS_CHECK } from "./abroad";
import { Subject } from "./bavarian";
import { bestFive, percentOf } from "./bestFive";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

/** Whether five academic subjects carry the letter grades Nuffic asks for. */
export type TopGrades = "unsure" | "yes" | "no";
export const TOP_GRADES: TopGrades[] = ["unsure", "yes", "no"];

/** Average in five subjects that lifts an ISC certificate to VWO level. */
export const NL_ISC_MIN = 75;

/** The letter grades that count for VWO level, for the boards where they decide. */
export const gradesAsked = (board: BoardId): string | null =>
  board === "cbse" ? "A1, A2 or B1" : board === "nios" ? "A, B or C" : null;

const NOT_COUNTED = "Physical education, work experience and general studies do not count as relevant subjects.";
const BRIDGE = "One way around it: pass the whole first year at a Dutch university of applied sciences in a related subject. Radboud, for example, then considers you, with conditions.";

interface Input {
  percentage: number;
  /** Valid subject rows; null when only an overall percentage is known. */
  subjects: Subject[] | null;
  pass: number;
  board: BoardId;
  topGrades: TopGrades;
  english: EnglishProof;
}

export function netherlandsRoutes({ percentage, subjects, pass, board, topGrades, english }: Input): Route[] {
  const hbo: Route = { id: "nl-hbo", title: "University of applied sciences (HBO)", status: "confirm", reasons: [] };
  const passed = subjects?.filter((s) => (s.marks / s.max) * 100 >= pass).length ?? 0;
  if (!subjects || subjects.length < 5) {
    if (percentage < pass) hbo.status = "no";
    hbo.reasons.push("You need a pass in five relevant Class XII subjects. Enter all five to check.");
  } else if (passed >= 5) {
    hbo.status = "yes";
    hbo.reasons.push(`You passed ${passed} subjects. Nuffic compares a pass in five relevant subjects with the Dutch HAVO diploma, which is the entry level.`);
  } else {
    hbo.status = "no";
    hbo.reasons.push(`You need a pass in five relevant subjects and have ${passed}.`);
  }
  hbo.reasons.push(NOT_COUNTED);

  const wo: Route = { id: "nl-wo", title: "Research university (WO)", status: "no", reasons: [] };
  const asked = gradesAsked(board);
  if (asked) {
    if (topGrades === "yes") {
      wo.status = board === "nios" ? "confirm" : "yes";
      wo.reasons.push(`Five relevant subjects graded ${asked} compare with the Dutch VWO diploma, the entry level for research universities.`);
      wo.reasons.push(board === "nios"
        ? "Maastricht names NIOS in its 2027/28 list. The lists from Radboud and TU Delft name only CBSE and CISCE, so ask before you apply there."
        : "Programmes add subject rules. TU Delft, for example, asks for mathematics and physics in aerospace engineering.");
    } else if (topGrades === "unsure") {
      wo.status = "confirm";
      wo.reasons.push(`This depends on letter grades, not percentages: you need ${asked} in five relevant subjects. Look for them on your marksheet, then answer the question under "What you want to study".`);
      if (board === "cbse") wo.reasons.push("CBSE gives A1 to the top eighth of passed candidates, A2 to the next eighth and B1 to the one after, so the marks behind them change every year.");
    } else {
      wo.reasons.push(`Research universities need ${asked} in five relevant subjects.`, BRIDGE);
    }
  } else if (board === "cisce") {
    const five = subjects ? bestFive(subjects) : null;
    const avg = five ? percentOf(five) : null;
    if (avg === null) {
      wo.status = percentage >= NL_ISC_MIN ? "confirm" : "no";
      wo.reasons.push(`You need an average of ${NL_ISC_MIN}% in five relevant subjects. Enter them one by one to check.`);
    } else if (avg >= NL_ISC_MIN) {
      const low = [...subjects!].filter((s) => (s.marks / s.max) * 100 >= NL_ISC_MIN).length < 5;
      wo.status = "yes";
      wo.reasons.push(`Your best five subjects average ${avg.toFixed(2)}%, above the ${NL_ISC_MIN}% that compares with the Dutch VWO diploma.`);
      if (low) wo.reasons.push(`Radboud and TU Delft want ${NL_ISC_MIN}% in each of the five, which you do not have yet.`);
    } else {
      wo.reasons.push(`Your best five subjects average ${avg.toFixed(2)}%. Research universities need ${NL_ISC_MIN}%.`, BRIDGE);
    }
  } else {
    if (percentage >= NL_ISC_MIN) wo.status = "confirm";
    wo.reasons.push(
      "Nuffic compares a state board certificate with HAVO, one level below what research universities need.",
      `Maastricht makes an exception for the Intermediate Examination Certificate of a Board of Intermediate Education at ${NL_ISC_MIN}%.`, BRIDGE,
    );
  }

  const lang: Route = { id: "nl-english", title: "English at IELTS 6.0", status: "no", reasons: [] };
  if (english === "ielts6" || english === "ielts65") {
    lang.status = "yes";
    lang.reasons.push("IELTS 6.0 is the minimum at universities such as Saxion, HAN and The Hague. Some also set a minimum for speaking, and research universities can ask for more.");
  } else if (english === "school") {
    lang.status = "confirm";
    lang.reasons.push("Exemptions usually cover schooling in countries such as the UK, Ireland or the USA. Expect to need a test, and ask your university.");
  } else {
    lang.reasons.push(`${english === "b2" ? "IELTS 5.5 is below the minimum. " : ""}You need IELTS Academic 6.0 or an equal test, taken at a test centre within the last two years.`);
  }
  return [hbo, wo, lang];
}

export function netherlandsSteps(routes: Route[], board: BoardId): Step[] {
  const status = (id: Route["id"]) => routes.find((r) => r.id === id)!.status;
  const steps: Step[] = [];
  const asked = gradesAsked(board);
  if (asked && status("nl-wo") === "confirm") {
    steps.push(board === "nios"
      ? { title: "Get your NIOS result checked", detail: `Send your marksheet to the university and ask whether it reads your grades as ${asked} in five relevant subjects.` }
      : { title: "Find the letter grades on your marksheet", detail: `Research universities need ${asked} in five relevant subjects.` });
  }
  if (status("nl-english") !== "yes") {
    steps.push({ title: "Reach IELTS 6.0", detail: "Take the Academic test at a centre. Several Dutch universities refuse home and online editions." });
  }
  steps.push(
    { title: "Check subject rules and limited places", detail: "Many programmes need mathematics, and some have a numerus fixus with its own selection." },
    {
      title: "Apply through Studielink",
      detail: "15 January is the deadline for numerus fixus programmes and 1 May the general one. For students who need a visa it is often earlier: Leiden and Saxion set 1 April.",
    },
    { title: "Let the university apply for your residence permit", detail: "You cannot apply yourself. The university sends the request to the immigration service (IND), and you show enough money for one year." },
  );
  return steps;
}

export function netherlandsDocs(board: BoardId): DocItem[] {
  const asked = gradesAsked(board);
  const docs: DocItem[] = [
    { id: "nl-class12", stage: "Recognition", label: "Class XII certificate and marksheet", hint: asked ? `The marksheet should show the letter grades (${asked} for research universities).` : undefined },
    { id: "nl-class10", stage: "Recognition", label: "Class X certificate and marksheet" },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("the Netherlands"));
  docs.push(
    { id: "nl-passport", stage: "Application", label: "Passport copy" },
    { id: "nl-english", stage: "Application", label: "IELTS Academic 6.0 or higher, or an equal test", hint: "Taken at a test centre, not older than two years." },
    { id: "nl-funds", stage: "Application", label: "Proof of money for one year", hint: "The university asks for this when it applies for your residence permit." },
  );
  return docs;
}
