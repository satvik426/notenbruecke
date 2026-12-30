/**
 * Entry rules for Indian Class XII holders in Poland. Checked 30 Dec 2026 against:
 *
 *  - NAWA: India's Higher Secondary Certificate and Standard 12 give the right to apply, with an individual
 *    recognition statement from NAWA (required since 1 July 2025; free, online, issued in Polish).
 *  - Act of 4 April 2025, Art. 70(5b) of the Law on Higher Education: applicants with a school certificate from
 *    outside the EU, EFTA, OECD, China and Ukraine must pass an entrance exam.
 *  - Regulation of 30 July 2025 (Journal of Laws 2025, item 1045): a closed list of documents that prove B2.
 *    IELTS 5.5 is on it. A school letter about English-medium teaching is not.
 */

import { EnglishProof, hasB2, NIOS_CHECK } from "./abroad";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

export function polandRoutes(percentage: number, pass: number, board: BoardId, english: EnglishProof): Route[] {
  const entry: Route = { id: "pl-entry", title: "English-taught Bachelor's at a Polish university", status: "no", reasons: [] };
  if (percentage < pass) {
    entry.reasons.push("You need a passed Class XII certificate. Your marks are below the pass mark.");
  } else {
    entry.status = board === "nios" ? "confirm" : "yes";
    entry.reasons.push("NAWA lists Indian Standard 12 and Higher Secondary certificates as giving the right to apply. Poland sets no national minimum percentage, so each university ranks applicants itself.");
    entry.reasons.push(board === "nios"
      ? "NAWA decides every case individually and its list does not name NIOS. Wait for the recognition statement before you pay tuition."
      : "You still need a recognition statement from NAWA before a university can admit you.");
  }

  const exam: Route = {
    id: "pl-exam", title: "Entrance exam", status: "confirm",
    reasons: ["By law, applicants with an Indian school certificate must pass the university's entrance exam. Wrocław University of Science and Technology tests mathematics and logic online; Łódź uses an online test for the chosen subject."],
  };

  const lang: Route = { id: "pl-english", title: "English at B2, with a listed certificate", status: "no", reasons: [] };
  if (hasB2(english)) {
    lang.status = "yes";
    lang.reasons.push("IELTS 5.5 or higher is on the official list of accepted certificates. Some programmes ask for more.");
  } else if (english === "school") {
    lang.reasons.push("Since 1 August 2025 universities can only accept documents on an official list, and a school letter about teaching in English is not on it. Take IELTS (5.5) or TOEFL iBT.");
  } else {
    lang.reasons.push("You need a B2 certificate from the official list, for example IELTS 5.5. For a programme taught in Polish you need Polish at B2.");
  }
  return [entry, exam, lang];
}

export function polandSteps(english: EnglishProof): Step[] {
  const steps: Step[] = [];
  if (!hasB2(english)) {
    steps.push({ title: "Get a B2 English certificate", detail: "IELTS 5.5 is enough by law. Check whether your programme asks for more." });
  }
  steps.push(
    { title: "Get your Class XII certificate apostilled", detail: "The apostille comes from the Ministry of External Affairs. Do this before any translation, because the translation has to include it." },
    { title: "Ask NAWA for a recognition statement", detail: "Free and online in the SYRENA system. Documents in English need no translation there. Start early, since NAWA gives no fixed processing time." },
    { title: "Apply and register for the entrance exam", detail: "Each university sets its own dates. For 2026/27, Wrocław University of Science and Technology took registrations from 1 to 20 June and held the exam on 2 July." },
    { title: "Accept your place, then apply for the visa", detail: "Consulates can check your documents and your English again, so carry the originals." },
  );
  return steps;
}

export function polandDocs(board: BoardId): DocItem[] {
  const docs: DocItem[] = [
    { id: "pl-class12", stage: "Recognition", label: "Class XII certificate and marksheet, apostilled" },
    { id: "pl-class10", stage: "Recognition", label: "Class X certificate and marksheet", hint: "NAWA asks for the document that let you enter senior secondary school." },
    { id: "pl-nawa", stage: "Recognition", label: "NAWA recognition statement", hint: "Free. If you are under 18, a parent signs a declaration for the application." },
    { id: "pl-access", stage: "Recognition", label: "Confirmation that Class XII gives access to university in India", hint: "Asked by the University of Warsaw, among others. Your school or board issues it." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Poland"));
  docs.push(
    { id: "pl-passport", stage: "Application", label: "Passport copy" },
    { id: "pl-english", stage: "Application", label: "B2 certificate from the official list, for example IELTS 5.5" },
    { id: "pl-translation", stage: "Application", label: "Sworn Polish translation of certificate and marksheet", hint: "Only where your university asks for it. Translate after the apostille." },
  );
  return docs;
}
