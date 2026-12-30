/**
 * Entry rules for Indian Class XII holders in Hungary. Checked 30 Dec 2026 against:
 *
 *  - University of Pécs: accepts CBSE, CISCE, NIOS and state boards with five academic subjects including
 *    mathematics, arts or science stream (no commerce stream).
 *  - BME: 70% overall and online tests in mathematics and physics. Corvinus: no minimum marks, interview.
 *  - English: IELTS 5.5 at BME and Debrecen, 6.0 at ELTE and Corvinus. Debrecen accepts a medium of
 *    instruction certificate; Corvinus wants proof that all exams were taken in English.
 *  - Stipendium Hungaricum 2027/28: deadline moved to 1 February 2027 (portal notice of 22 December 2026).
 *    India nominates through the UGC, whose last notice (2026/27) asked for 60% and offered 50 Bachelor's
 *    places. Applicants must be 18 by 31 August 2027.
 */

import { EnglishProof, hasB2 } from "./abroad";
import { Subject } from "./bavarian";
import { markIn } from "./bestFive";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

export const HU_SCHOLARSHIP_MIN = 60;

export function hungaryRoutes(percentage: number, subjects: Subject[] | null, pass: number, english: EnglishProof): Route[] {
  const entry: Route = { id: "hu-entry", title: "English-taught Bachelor's, paying tuition", status: "no", reasons: [] };
  if (percentage < pass) {
    entry.reasons.push("You need a passed Class XII certificate. Your marks are below the pass mark.");
  } else {
    const maths = subjects ? markIn(subjects, /^\s*math/i) : null;
    const complete = !!subjects && subjects.length >= 5 && maths !== null && maths >= pass;
    entry.status = complete ? "yes" : "confirm";
    entry.reasons.push("The University of Pécs names CBSE, ISC, NIOS and state boards. It wants five academic subjects with mathematics, from the arts or science stream.");
    if (!complete) entry.reasons.push("Enter five passed subjects with mathematics to check this. Without mathematics, look at universities such as Corvinus, which set no minimum marks.");
    entry.reasons.push(percentage >= 70
      ? "Your marks also reach the 70% that Budapest's technical university (BME) asks for."
      : "Budapest's technical university (BME) asks for 70% overall, which you do not have yet.");
  }

  const grant: Route = { id: "hu-scholarship", title: "Stipendium Hungaricum scholarship", status: "no", reasons: [] };
  if (percentage >= HU_SCHOLARSHIP_MIN) {
    grant.status = "confirm";
    grant.reasons.push(`It pays the tuition, HUF 43,700 a month and a dormitory place or HUF 40,000 towards rent. India's University Grants Commission (UGC) must nominate you; its last call asked for ${HU_SCHOLARSHIP_MIN}% and had 50 Bachelor's places.`);
    grant.reasons.push("You must be 18 by 31 August 2027.");
  } else {
    grant.reasons.push(`The last Indian call asked for ${HU_SCHOLARSHIP_MIN}% in the last exam. You have ${percentage.toFixed(2)}%.`);
  }

  const exam: Route = {
    id: "hu-exam", title: "Entrance exam or interview", status: "confirm",
    reasons: ["Most universities test you online. BME sets mathematics and physics, Debrecen tests the subject and Corvinus holds a short interview."],
  };

  const lang: Route = { id: "hu-english", title: "English at B2", status: "no", reasons: [] };
  if (english === "ielts6" || english === "ielts65") {
    lang.status = "yes";
    lang.reasons.push("IELTS 6.0 is enough at BME, Debrecen, ELTE and Corvinus.");
  } else if (hasB2(english)) {
    lang.status = "yes";
    lang.reasons.push("IELTS 5.5 is enough at BME and Debrecen. ELTE and Corvinus ask for 6.0.");
  } else if (english === "school") {
    lang.status = "confirm";
    lang.reasons.push("Debrecen accepts a medium of instruction certificate. Corvinus wants proof that all your exams were taken in English, and ELTE asks for a test.");
  } else {
    lang.reasons.push("You need B2, for example IELTS 5.5 at BME or Debrecen and 6.0 at ELTE or Corvinus.");
  }
  return [entry, grant, exam, lang];
}

export function hungarySteps(routes: Route[]): Step[] {
  const status = (id: Route["id"]) => routes.find((r) => r.id === id)!.status;
  const steps: Step[] = [];
  if (status("hu-english") !== "yes") steps.push({ title: "Settle your English proof", detail: "IELTS 6.0 keeps every university open. Debrecen also takes a medium of instruction certificate." });
  if (status("hu-scholarship") !== "no") {
    steps.push({
      title: "Apply for the scholarship first",
      detail: "The Hungarian portal closes on 1 February 2027 at 2 pm in Hungary, 6:30 pm in India. Also follow the UGC notice: it needs a printed copy by its own date.",
    });
  }
  steps.push(
    { title: "Apply to the university directly", detail: "For tuition-paying places in September 2027, Debrecen closes on 15 May and business at Szeged on 31 May. Check the date for your programme." },
    { title: "Prepare for the online exam", detail: "The questions stay at school level: mathematics and physics for engineering, biology and chemistry for medicine." },
    { title: "Accept your place, then apply for the visa", detail: "Scholarship results come in late June or July. The visa season is July and August." },
  );
  return steps;
}

export function hungaryDocs(routes: Route[]): DocItem[] {
  const docs: DocItem[] = [
    { id: "hu-class12", stage: "Recognition", label: "Class XII certificate and marksheet", hint: "Still waiting for results? The UGC takes the Class XI marksheet for now." },
    { id: "hu-class10", stage: "Recognition", label: "Class X certificate", hint: "Also proves your date of birth for the UGC." },
    { id: "hu-passport", stage: "Application", label: "Passport copy" },
    { id: "hu-english", stage: "Application", label: "English certificate at B2, or a medium of instruction certificate where accepted" },
  ];
  if (routes.find((r) => r.id === "hu-scholarship")!.status !== "no") {
    docs.push({ id: "hu-ugc", stage: "Application", label: "Printed scholarship application for the UGC", hint: "Send it only as the UGC notice for 2027/28 says." });
  }
  return docs;
}
