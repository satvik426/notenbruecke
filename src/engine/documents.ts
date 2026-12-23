/**
 * Document lists from APS India (JEE leaflet, valid as of April 2023; FAQ checked 3 Dec 2026)
 * and DAAD India Studienkolleg guidance. Always compare against the current checklist on aps-india.de.
 */

import { BoardId } from "./boards";
import { Route } from "./eligibility";

export interface DocItem {
  id: string;
  label: string;
  hint?: string;
  stage: "APS" | "Studienkolleg / university" | "Recognition" | "Application";
}

const APS_BASE: DocItem[] = [
  { id: "aps-form", stage: "APS", label: "Printed, signed APS application form with a passport photo", hint: "Photo not older than 6 months." },
  { id: "aps-fee", stage: "APS", label: "APS fee payment receipt", hint: "18,000 INR per the April 2023 leaflet. Non-refundable, so check eligibility first." },
  { id: "aadhaar", stage: "APS", label: "Aadhaar card copy with linked mobile number" },
  { id: "passport", stage: "APS", label: "Passport copy (first and last page)" },
  { id: "class10", stage: "APS", label: "Class X marksheet and certificate" },
  { id: "class12", stage: "APS", label: "Class XII marksheet and passing certificate", hint: "APS only processes completed qualifications. Provisional results will not do." },
];

const NIOS_DOCS: DocItem[] = [
  { id: "nios-consolidated", stage: "APS", label: "NIOS consolidated marksheet showing all five subjects passed", hint: "Include TOC subjects if you carried credits over from another board." },
  { id: "nios-migration", stage: "APS", label: "Proof of 12 years of schooling (Class X from a recognised board)", hint: "Some admission offices scrutinise open-school certificates; get written confirmation from your target Studienkolleg." },
];

const JEE_DOCS: DocItem[] = [
  { id: "jee-main", stage: "APS", label: "JEE Main scorecard" },
  { id: "jee-adv", stage: "APS", label: "JEE Advanced scorecard showing you qualified" },
];

const ONEYEAR_DOCS: DocItem[] = [
  { id: "sem-marks", stage: "APS", label: "Marksheets for your first two Bachelor's semesters" },
  { id: "uni-recognised", stage: "APS", label: "Proof your college and programme are recognised (not distance mode for restricted disciplines)" },
];

const ADMISSION_DOCS: DocItem[] = [
  { id: "aps-cert", stage: "Studienkolleg / university", label: "APS certificate (digital PDF, unmodified)" },
  { id: "translations", stage: "Studienkolleg / university", label: "Notarised English translations of any document issued only in a regional language" },
];

const SK_DOCS: DocItem[] = [
  { id: "german-cert", stage: "Studienkolleg / university", label: "German language certificate (B1 to B2, as the Studienkolleg requires)" },
];

export function requiredDocuments(board: BoardId, routes: Route[]): DocItem[] {
  const open = (id: Route["id"]) => routes.find((r) => r.id === id)!.status !== "no";
  const list = [...APS_BASE];
  if (board === "nios") list.push(...NIOS_DOCS);
  if (open("jee")) list.push(...JEE_DOCS);
  if (open("oneyear")) list.push(...ONEYEAR_DOCS);
  list.push(...ADMISSION_DOCS);
  if (open("studienkolleg")) list.push(...SK_DOCS);
  return list;
}
