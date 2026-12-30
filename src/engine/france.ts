/**
 * Entry rules for Indian Class XII holders in France. Checked 30 Dec 2026 against:
 *
 *  - Campus France India: students living in India must use the "Études en France" platform, from the
 *    application to the visa. Fee INR 20,000 since 1 August 2026, paid only through the official link.
 *  - First year of a Licence: preliminary admission request (DAP), up to 3 universities. For 2027/28 the India
 *    page and the ministry give 15 January 2027 as the deadline; campusfrance.org still shows 15 December 2026.
 *  - DAP notice 2027/28: a French test (TCF) unless you hold a B2 diploma or higher.
 *  - Campus France India: many programmes are taught in English and need no French; most institutes do not
 *    insist on IELTS or TOEFL, with exceptions.
 *  - No minimum percentage is published for Class XII.
 */

import { EnglishProof, hasB2, NIOS_CHECK } from "./abroad";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

export type FrenchLevel = "none" | "B1" | "B2";
export const FRENCH_LEVELS: FrenchLevel[] = ["none", "B1", "B2"];

export function franceRoutes(percentage: number, pass: number, board: BoardId, english: EnglishProof, french: FrenchLevel): Route[] {
  const passed = percentage >= pass;
  const access = passed
    ? "Class XII gives access to university in India, which is what France looks at. It publishes no minimum percentage, and each university selects on your file."
    : "You need a passed Class XII certificate. Your marks are below the pass mark.";
  const nios = board === "nios" ? ["Campus France India does not mention NIOS. Ask its office before you pay the fee."] : [];

  const licence: Route = { id: "fr-licence", title: "Licence at a public university, taught in French", status: "no", reasons: [access] };
  if (french === "B2") {
    if (passed) licence.status = board === "nios" ? "confirm" : "yes";
    licence.reasons.push("A French diploma at B2, such as DELF B2, exempts you from the language test.");
  } else if (french === "B1") {
    if (passed) licence.status = "confirm";
    licence.reasons.push("You must sit the TCF test with your application. Universities usually look for B2, so B1 is a risk.");
  } else {
    licence.reasons.push("You need French, usually at B2, shown by a diploma or the TCF test.");
  }
  licence.reasons.push(...nios);

  const en: Route = { id: "fr-english", title: "Bachelor's taught in English", status: "no", reasons: [access] };
  if (passed) en.status = hasB2(english) && board !== "nios" ? "yes" : "confirm";
  en.reasons.push(
    hasB2(english)
      ? "No French is needed, and your certificate shows your English. Check the score your school asks for."
      : "No French is needed. Campus France says most institutes do not insist on IELTS or TOEFL, but some do, so ask yours.",
    "Many of these are at private schools with higher fees. Check that the degree is recognised by the French state.",
    ...nios,
  );
  return [licence, en];
}

export function franceSteps(routes: Route[], french: FrenchLevel): Step[] {
  const steps: Step[] = [];
  if (french !== "B2") {
    steps.push({ title: "Choose between French and English", detail: "Public universities mostly teach the Licence in French at B2. Without French, look at Bachelor's programmes taught in English." });
  }
  steps.push(
    { title: "Open an Études en France account", detail: "Everyone living in India applies on this platform. Fill in your academic record, languages, CV and motivation for each programme." },
    {
      title: "Send the DAP request in time",
      detail: "For the first year of a Licence you name up to three universities. For 2027/28, Campus France India gives 15 January 2027 as the last day. The next round usually opens in October.",
    },
    { title: "Pay the fee and attend the interview", detail: "The fee is INR 20,000. Pay only through the official link you get after your file is checked, never through an agent." },
    { title: "Confirm your place, then apply for the visa", detail: "Use the France-Visas site and book the VFS appointment. You need your Campus France number for it." },
  );
  return steps;
}

export function franceDocs(board: BoardId, routes: Route[]): DocItem[] {
  const licence = routes.find((r) => r.id === "fr-licence")!.status !== "no";
  const docs: DocItem[] = [
    { id: "fr-class12", stage: "Recognition", label: "Class XII certificate and marksheet", hint: "Still in Class XII? Marksheets for the last two years and the first term are used instead." },
    { id: "fr-class10", stage: "Recognition", label: "Class X certificate and marksheet" },
  ];
  if (licence) docs.push({ id: "fr-translation", stage: "Recognition", label: "Official French translation of your certificate", hint: "The admission request asks for a sworn translation." });
  if (board === "nios") docs.push(NIOS_CHECK("France"));
  docs.push(
    { id: "fr-passport", stage: "Application", label: "Passport copy and a photograph" },
    { id: "fr-cv", stage: "Application", label: "CV and a motivation text for each programme" },
    licence
      ? { id: "fr-french", stage: "Application", label: "French diploma at B2, or your TCF result" }
      : { id: "fr-english", stage: "Application", label: "Proof of English, where the school asks for it" },
    { id: "fr-fee", stage: "Application", label: "Campus France fee receipt (INR 20,000)", hint: "Bring it to the interview with your originals and one set of copies." },
  );
  return docs;
}
