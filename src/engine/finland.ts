/**
 * Entry rules for Indian Class XII holders in Finland. Checked 30 Dec 2026 against:
 *
 *  - Studyinfo: a certificate that gives access to higher education in India gives eligibility. English-taught
 *    programmes, joint application 7 to 21 January 2027, fee EUR 100 for applicants from outside the EU.
 *  - UASinfo: International UAS Exam online on 23 March 2027; IELTS Academic 6.0 attached by 28 January 2027.
 *    A school letter is not among the accepted proofs.
 *  - Turku UAS, separate application: CBSE or ISC with 60% overall and 60% in mathematics or economics; state
 *    boards 80% and 80%. SAT route from 400 + 400, without a separate English test.
 *  - Arcada, separate application: CBSE or ISC with 60% overall, in English and in mathematics or economics;
 *    no separate English proof.
 */

import { EnglishProof, NIOS_CHECK } from "./abroad";
import { Subject } from "./bavarian";
import { markIn } from "./bestFive";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

/** Turku's minimum, both overall and in mathematics or economics. */
export const finnishMinimum = (board: BoardId) => (board === "state" ? 80 : 60);

const enough = (english: EnglishProof) => english === "ielts6" || english === "ielts65";

export function finlandRoutes(percentage: number, subjects: Subject[], pass: number, board: BoardId, english: EnglishProof): Route[] {
  const passed = percentage >= pass;
  const nios = board === "nios";

  const exam: Route = { id: "fi-exam", title: "University of applied sciences, by entrance exam", status: "no", reasons: [] };
  if (!passed) {
    exam.reasons.push("You need a passed Class XII certificate. Your marks are below the pass mark.");
  } else {
    exam.status = nios ? "confirm" : "yes";
    exam.reasons.push("Any Class XII that opens university in India makes you eligible. One online exam, the International UAS Exam, then decides for most programmes, not your percentage.");
    if (nios) exam.reasons.push("The Finnish lists we checked do not name NIOS. Ask the admissions office before you pay the fee.");
  }

  const min = finnishMinimum(board);
  const key = Math.max(markIn(subjects, /^\s*math/i) ?? -1, markIn(subjects, /^\s*economics/i) ?? -1);
  const marks: Route = { id: "fi-marks", title: "Admission on your marks", status: "no", reasons: [] };
  if (nios) {
    if (percentage >= min) marks.status = "confirm";
    marks.reasons.push("Turku UAS and Arcada publish marks for CBSE, ISC or state boards only. Ask them how they read a NIOS result.");
  } else if (percentage < min) {
    marks.reasons.push(`Turku UAS asks for ${min}% overall and ${min}% in mathematics or economics from your board. You have ${percentage.toFixed(2)}% overall.`);
  } else if (key < 0) {
    marks.status = "confirm";
    marks.reasons.push(`Your overall marks reach the ${min}% that Turku UAS asks for. You also need ${min}% in mathematics or economics: enter that subject to check.`);
  } else if (key < min) {
    marks.reasons.push(`Turku UAS also asks for ${min}% in mathematics or economics. Your best is ${key.toFixed(0)}%.`);
  } else {
    marks.status = "yes";
    marks.reasons.push(`You reach the ${min}% that Turku UAS asks for, overall and in mathematics or economics.`);
    if (board !== "state") marks.reasons.push("Arcada takes the same marks and also wants 60% in English, which then replaces a language test.");
  }
  marks.reasons.push("This runs through each university's separate application, with its own dates.");

  const sat: Route = {
    id: "fi-sat", title: "Admission with the SAT", status: passed ? "confirm" : "no",
    reasons: ["Many universities rank applicants by SAT score. Turku UAS, for example, starts at 400 in each of the two sections and then needs no separate English test."],
  };

  const lang: Route = { id: "fi-english", title: "English at IELTS 6.0", status: "no", reasons: [] };
  if (enough(english)) {
    lang.status = "yes";
    lang.reasons.push("IELTS Academic 6.0 meets the requirement for the joint exam. Some universities ask for more.");
  } else {
    lang.reasons.push(
      english === "school" ? "For the joint exam a school letter does not count. You need IELTS Academic 6.0 or another listed test."
        : `${english === "b2" ? "IELTS 5.5 is below the minimum. " : ""}You need IELTS Academic 6.0 or another listed test, attached by the document deadline.`,
    );
  }
  return [exam, marks, sat, lang];
}

export function finlandSteps(routes: Route[], english: EnglishProof): Step[] {
  const steps: Step[] = [];
  if (!enough(english)) steps.push({ title: "Take IELTS Academic, or the SAT", detail: "You need 6.0. For spring 2027 the result must be attached by 28 January 2027. The SAT can replace it where a programme uses SAT selection." });
  steps.push({ title: "Apply on Studyinfo", detail: "The joint application for programmes in English runs from 7 to 21 January 2027. The fee is EUR 100." });
  if (routes.find((r) => r.id === "fi-marks")!.status !== "no") {
    steps.push({ title: "Look for separate applications too", detail: "Turku UAS and Arcada admit Indian applicants on their marks in their own rounds. Check their pages for the dates." });
  }
  steps.push(
    { title: "Sit the International UAS Exam", detail: "Online, on your own computer, on 23 March 2027. One exam counts for every programme that uses it." },
    { title: "Accept your place and apply for the residence permit", detail: "Pay the tuition for the first year, or show your scholarship decision, and apply at once: processing takes time." },
  );
  return steps;
}

export function finlandDocs(board: BoardId): DocItem[] {
  const docs: DocItem[] = [
    { id: "fi-class12", stage: "Recognition", label: "Class XII certificate and marksheet", hint: "Issued by the board. Translate anything that is not in English." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Finland"));
  docs.push(
    { id: "fi-passport", stage: "Application", label: "Passport copy" },
    { id: "fi-english", stage: "Application", label: "IELTS Academic 6.0, another listed test, or your SAT score" },
    { id: "fi-fee", stage: "Application", label: "Payment of the EUR 100 application fee", hint: "Pay soon after you apply. Unpaid applications are not processed." },
  );
  return docs;
}
