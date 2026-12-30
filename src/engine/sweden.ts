/**
 * Entry rules for Indian Class XII holders in Sweden. Checked 30 Dec 2026 against Universityadmissions.se:
 *
 *  - A Class XII certificate from a nationally recognised board gives general eligibility, with a pass in
 *    mathematics (Class XII, or Class X instead) for anyone who finished after 2009.
 *  - English 6 is met by the English paper of CBSE (2008 onwards) or ISC. Other boards need English plus three
 *    subjects taught in English, stated on the certificate, or a test: IELTS 6.5 with no part below 5.5.
 *  - Documents need the board's stamp and signature; files signed only through DigiLocker are refused.
 *  - Autumn 2027: open 16 October 2026 to 15 January 2027, fee (SEK 900) and documents by 1 February,
 *    results 8 April. Eligible applicants compete on a merit rating.
 */

import { EnglishProof, NIOS_CHECK } from "./abroad";
import { Subject } from "./bavarian";
import { markIn } from "./bestFive";
import { BoardId } from "./boards";
import { DocItem } from "./documents";
import { Route } from "./eligibility";
import { Step } from "./nextSteps";

const centralBoard = (board: BoardId) => board === "cbse" || board === "cisce";

export function swedenRoutes(percentage: number, subjects: Subject[], pass: number, board: BoardId, english: EnglishProof): Route[] {
  const maths = markIn(subjects, /^\s*math/i);
  const entry: Route = { id: "se-entry", title: "Bachelor's taught in English", status: "yes", reasons: [] };
  if (percentage < pass) {
    entry.status = "no";
    entry.reasons.push("You need a passed Class XII certificate. Your marks are below the pass mark.");
  } else {
    entry.reasons.push("A passed Class XII from a nationally recognised board gives general eligibility. Sweden publishes no minimum percentage, but places go to the highest merit ratings.");
    if (maths === null) {
      entry.status = "confirm";
      entry.reasons.push("You also need a pass in mathematics. Class X mathematics counts if you did not take it in Class XII.");
    } else if (maths < pass) {
      entry.status = "confirm";
      entry.reasons.push("Your Class XII mathematics is below the pass mark. A pass in Class X mathematics can replace it.");
    } else {
      entry.reasons.push("Your pass in mathematics meets the general requirement. Many programmes ask for a higher level.");
    }
    if (board === "nios") {
      entry.status = "confirm";
      entry.reasons.push("The Swedish list does not name NIOS. Ask Universityadmissions.se before you pay the fee.");
    }
  }

  const mark = markIn(subjects, /^\s*english\b/i);
  const lang: Route = { id: "se-english", title: "English requirement", status: "no", reasons: [] };
  if (english === "ielts65") {
    lang.status = "yes";
    lang.reasons.push("IELTS Academic 6.5 with no part below 5.5 meets the requirement.");
  } else if (centralBoard(board) && mark !== null && mark >= pass) {
    lang.status = "yes";
    lang.reasons.push(`Your ${board === "cbse" ? "CBSE" : "ISC"} English paper meets the requirement. You need no IELTS.`);
  } else if (centralBoard(board)) {
    lang.status = "confirm";
    lang.reasons.push(`A pass in the ${board === "cbse" ? "CBSE" : "ISC"} English paper meets the requirement without a test. Enter your English marks to check.`);
  } else if (english === "school") {
    lang.status = "confirm";
    lang.reasons.push("It counts if your certificate itself says the teaching was in English and shows English plus three other subjects. A separate school letter is not accepted.");
  } else {
    lang.reasons.push(`${english === "ielts6" || english === "b2" ? "Your score is below the minimum. " : ""}You need IELTS Academic 6.5 with no part below 5.5, or a certificate that says you were taught in English.`);
  }
  return [entry, lang];
}

export function swedenSteps(routes: Route[], board: BoardId): Step[] {
  const status = (id: Route["id"]) => routes.find((r) => r.id === id)!.status;
  const steps: Step[] = [];
  if (board === "nios") steps.push({ title: "Ask whether your NIOS certificate counts", detail: "Write to Universityadmissions.se and keep the answer." });
  if (status("se-english") !== "yes") steps.push({ title: "Settle your English proof", detail: "IELTS Academic 6.5 with no part below 5.5, unless your certificate meets the rule." });
  steps.push(
    { title: "Check the level of mathematics and science", detail: "Each programme lists Swedish course levels such as Mathematics 3 or Physics 2. Compare them with your Class XII syllabus." },
    { title: "Apply on Universityadmissions.se", detail: "One application covers several programmes, ranked in your order. For autumn 2027 the last day is 15 January 2027. The next round opens in October." },
    { title: "Pay the fee and send documents", detail: "SEK 900 and all documents by 1 February 2027. Get the marksheet stamped and signed by the board, because files signed only through DigiLocker are refused." },
    { title: "Pay the tuition, then apply for the residence permit", detail: "Results for Bachelor's come on 8 April 2027. The university sends the invoice, and the permit needs the first payment." },
  );
  return steps;
}

export function swedenDocs(board: BoardId, routes: Route[]): DocItem[] {
  const docs: DocItem[] = [
    { id: "se-class12", stage: "Recognition", label: "Class XII certificate and statement of marks, stamped and signed", hint: "Issued by the board, not the school. A DigiLocker file alone is not accepted." },
    { id: "se-class10", stage: "Recognition", label: "Class X certificate and marksheet", hint: "Shows the pass in mathematics if you did not take it in Class XII." },
  ];
  if (board === "nios") docs.push(NIOS_CHECK("Sweden"));
  docs.push({ id: "se-passport", stage: "Application", label: "Copy of the passport photo page", hint: "Name and birth date must match your certificates." });
  if (routes.find((r) => r.id === "se-english")!.status !== "yes") docs.push({ id: "se-english", stage: "Application", label: "IELTS Academic 6.5, or an equal test" });
  docs.push({ id: "se-fee", stage: "Application", label: "Receipt for the SEK 900 application fee" });
  return docs;
}
