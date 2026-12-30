/**
 * Entry rules for Indian Class XII holders in Austria. Checked 30 Dec 2026 against:
 *
 *  - University of Vienna and University of Graz: at least 70% of the maximum marks in Class XII. Graz also
 *    wants 50% in every subject and six general subjects (two languages, mathematics, a science, a humanities
 *    subject and one more); gaps can mean supplementary exams.
 *  - Vienna, Graz and TU Graz: a competence check in person at VFS Education Services before you apply, passed
 *    with 50%. About EUR 100 to 150.
 *  - Apostille on the certificate, then a translation if it is not in German or English.
 *  - TU Wien, TU Graz: German A2 to apply and C1 to start a programme taught in German.
 */

import { NIOS_CHECK } from "./abroad";
import { Subject } from "./bavarian";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { GermanLevel, Route } from "./eligibility";
import { Step } from "./nextSteps";

export const AT_OVERALL_MIN = 70;
export const AT_SUBJECT_MIN = 50;

export function austriaRoutes(percentage: number, subjects: Subject[] | null, board: BoardId, german: GermanLevel): Route[] {
  const entry: Route = { id: "at-entry", title: "Bachelor's at a public university", status: "no", reasons: [] };
  if (percentage < AT_OVERALL_MIN) {
    entry.reasons.push(`Vienna and Graz process Indian applications from ${AT_OVERALL_MIN}% of the maximum marks. You have ${percentage.toFixed(2)}%, ${(AT_OVERALL_MIN - percentage).toFixed(2)} points short.`);
  } else {
    const low = subjects?.filter((s) => (s.marks / s.max) * 100 < AT_SUBJECT_MIN) ?? [];
    entry.reasons.push(`${percentage.toFixed(2)}% meets the ${AT_OVERALL_MIN}% minimum that Vienna and Graz set for Indian certificates.`);
    if (!subjects) {
      entry.status = "confirm";
      entry.reasons.push(`Graz also wants ${AT_SUBJECT_MIN}% in every subject. Enter your marks subject by subject to check.`);
    } else if (low.length) {
      entry.status = "confirm";
      entry.reasons.push(`Graz also wants ${AT_SUBJECT_MIN}% in every subject, and ${low.length === 1 ? "one of yours is" : `${low.length} of yours are`} below that.`);
    } else {
      entry.status = board === "nios" ? "confirm" : "yes";
    }
    entry.reasons.push("Graz looks for six general subjects, among them two languages, mathematics, a science and a humanities subject. Missing ones can mean extra exams.");
    if (board === "nios") entry.reasons.push("The Austrian pages do not mention open schooling. Ask the admissions office about NIOS first.");
  }

  const check: Route = {
    id: "at-check", title: "Competence check in India", status: percentage < AT_OVERALL_MIN ? "no" : "confirm",
    reasons: ["Vienna, Graz and TU Graz require it before you apply. You sit it in person at VFS Education Services, for about EUR 100 to 150, and need at least 50%. It covers English, mathematics, sciences, history and geography, and German for programmes in German."],
  };

  const lang: Route = { id: "at-german", title: "German for programmes in German", status: "no", reasons: [] };
  if (german === "C1") {
    lang.status = "yes";
    lang.reasons.push("C1 is the level you need to start a programme taught in German.");
  } else if (german === "A2" || german === "B1" || german === "B2") {
    lang.status = "confirm";
    lang.reasons.push(`With ${german} you can apply at TU Wien or TU Graz, which ask for A2 with the application. You must reach C1 before the programme itself starts.`);
  } else {
    lang.reasons.push("Most Bachelor's programmes are taught in German. You need A2 to apply and C1 to start. A programme in English needs an English certificate instead.");
  }
  return [entry, check, lang];
}

export function austriaSteps(percentage: number, german: GermanLevel): Step[] {
  if (percentage < AT_OVERALL_MIN) {
    return [{ title: `Raise your Class XII score to ${AT_OVERALL_MIN}%`, detail: "Ask your board about an improvement exam. A completed three-year Bachelor's in India is another way in." }];
  }
  const steps: Step[] = [];
  if (german !== "C1") {
    steps.push({
      title: german === "none" || german === "A1" ? "Reach German A2, then plan for C1" : "Take your German to C1",
      detail: "This takes the longest. The universities run preparation courses for admitted applicants who still need C1.",
    });
  }
  steps.push(
    { title: "Get your Class XII certificate apostilled", detail: "The apostille comes from the Ministry of External Affairs. Translate afterwards if a document is not in German or English." },
    { title: "Pass the competence check at VFS", detail: "Book it with the university and programme you want. Have the result before you apply, because applications without it are not processed." },
    { title: "Apply to the university", detail: "For the winter semester, TU Wien advises applicants from outside the EU to apply between 16 January and 15 July. TU Graz takes applications from 1 May to 15 August. Programmes with an entrance exam close earlier, in spring." },
    { title: "Apply for the residence permit", detail: "Start as soon as you have the admission letter." },
  );
  return steps;
}

export function austriaDocs(board: BoardId): DocItem[] {
  const docs: DocItem[] = [
    { id: "at-class12", stage: "Recognition", label: "Class XII certificate and marksheet, apostilled" },
    { id: "at-class10", stage: "Recognition", label: "Class X certificate and marksheet", hint: "Helps to show twelve years of school and your general subjects." },
    { id: "at-check", stage: "Recognition", label: "Confirmation of the VFS competence check", hint: "VFS sends the result to the university itself." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Austria"));
  docs.push(
    { id: "at-passport", stage: "Application", label: "Passport copy" },
    { id: "at-german", stage: "Application", label: "German certificate, A2 or higher", hint: "C1 before you start a programme taught in German." },
    { id: "at-cv", stage: "Application", label: "CV", hint: "Asked by TU Graz." },
  );
  return docs;
}
