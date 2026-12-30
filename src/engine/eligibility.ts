/**
 * Eligibility rules for Indian Class XII holders, per APS India notice of 23 Feb 2026
 * (anabin update effective 15 Mar 2026, admissions from Winter Semester 2026/27):
 *  1. Class XII + APS, >= 70% of max overall marks -> subject-restricted admission via Studienkolleg.
 *  2. Class XII >= 70% + APS + one successful academic year of a recognised Bachelor's
 *     -> direct subject-restricted admission to that field and closely related subjects.
 * DAAD India: a valid JEE Advanced result allows direct subject-specific admission to
 * technology / natural-science courses. Whether the 70% rule also applies to the JEE
 * procedure is not stated in the APS notice, so the JEE route is reported as "confirm".
 */

import { FieldId, fieldById } from "./fields";
import { University, studienkollegById } from "./universities";

export const APS_MIN_PERCENT = 70;

export type GermanLevel = "none" | "A1" | "A2" | "B1" | "B2" | "C1";
const LEVEL_RANK: Record<GermanLevel, number> = { none: 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

export interface Profile {
  percentage: number;
  field: FieldId;
  jeeAdvanced: boolean;
  oneYearDone: boolean;
  /** Field of the completed Indian bachelor's year. */
  oneYearField: FieldId;
  german: GermanLevel;
}

export type Status = "yes" | "confirm" | "no";

export interface Route {
  id:
    | "studienkolleg" | "oneyear" | "jee"
    | "lt-entry" | "lt-english"
    | "it-english" | "it-italian"
    | "ie-entry" | "ie-foundation" | "ie-english"
    | "nl-hbo" | "nl-wo" | "nl-english"
    | "fr-licence" | "fr-english"
    | "pl-entry" | "pl-exam" | "pl-english"
    | "se-entry" | "se-english"
    | "fi-exam" | "fi-marks" | "fi-sat" | "fi-english"
    | "at-entry" | "at-check" | "at-german"
    | "hu-entry" | "hu-scholarship" | "hu-exam" | "hu-english";
  title: string;
  status: Status;
  reasons: string[];
}

export function evaluateRoutes(p: Profile): Route[] {
  const meets70 = p.percentage >= APS_MIN_PERCENT;
  const gap = Math.max(0, APS_MIN_PERCENT - p.percentage);
  const short = `Your overall Class XII score is ${p.percentage.toFixed(2)}%, ${gap.toFixed(2)} points below the 70% minimum.`;

  const sk: Route = { id: "studienkolleg", title: "Studienkolleg, then Feststellungsprüfung", status: "no", reasons: [] };
  if (!meets70) {
    sk.reasons.push(short);
  } else if (LEVEL_RANK[p.german] < LEVEL_RANK.B1) {
    sk.status = "confirm";
    sk.reasons.push("Your marks qualify. Studienkollegs teach in German and set an entrance test; most expect B1 to B2 before you sit it.");
  } else {
    sk.status = "yes";
    sk.reasons.push(`Your marks meet the 70% minimum and you have German at ${p.german}. Check whether your chosen Studienkolleg wants B2.`);
  }

  const oy: Route = { id: "oneyear", title: "One year of a Bachelor's in India, then direct entry", status: "no", reasons: [] };
  if (!meets70) oy.reasons.push(short + " Completing a year in India does not lift this requirement.");
  else if (!p.oneYearDone) oy.reasons.push("Open to you once you finish two semesters of a recognised Bachelor's programme in India.");
  else if (p.oneYearField !== p.field) {
    oy.status = "confirm";
    oy.reasons.push(`Admission is restricted to the field you studied (${fieldById(p.oneYearField).name}) and closely related subjects. Ask the university whether your target subject counts as related.`);
  } else {
    oy.status = "yes";
    oy.reasons.push("You can apply directly to Bachelor's programmes in the same or a closely related field.");
  }

  const jee: Route = { id: "jee", title: "JEE Advanced, direct entry for technical subjects", status: "no", reasons: [] };
  if (!p.jeeAdvanced) jee.reasons.push("Needs a passed JEE Advanced result (APS has a separate JEE checklist).");
  else if (p.field !== "tech") jee.reasons.push("JEE Advanced only opens technology and natural-science programmes.");
  else {
    jee.status = "confirm";
    jee.reasons.push("Direct subject-restricted entry to technical programmes. The 2026 APS notice does not say whether the 70% rule also applies here, so confirm with APS India before paying.");
  }

  return [sk, oy, jee];
}

export interface UniVerdict {
  uni: University;
  status: Status;
  route: string;
  detail: string;
}

const RANK: Record<Status, number> = { yes: 2, confirm: 1, no: 0 };

/** Best available path into this university; direct routes win ties over Studienkolleg. */
export function evaluateUniversity(uni: University, p: Profile, routes: Route[]): UniVerdict {
  const byId = Object.fromEntries(routes.map((r) => [r.id, r]));
  const candidates: UniVerdict[] = [];

  if (byId.oneyear.status !== "no") {
    candidates.push(
      byId.oneyear.status === "yes"
        ? { uni, status: "yes", route: "Direct application", detail: "Apply straight to the Bachelor's programme. Programme-specific grade cut-offs (NC) still apply." }
        : { uni, status: "confirm", route: "Direct application, related field only", detail: byId.oneyear.reasons[0] },
    );
  }
  if (byId.jee.status !== "no") {
    candidates.push({ uni, status: "confirm", route: "Direct application with JEE Advanced", detail: "Apply to technical programmes once APS confirms your JEE route." });
  }
  if (byId.studienkolleg.status !== "no") candidates.push(viaStudienkolleg(uni, p, byId.studienkolleg.status));

  if (candidates.length === 0) {
    return { uni, status: "no", route: "No route yet", detail: byId.studienkolleg.reasons[0] };
  }
  return candidates.reduce((best, c) => (RANK[c.status] > RANK[best.status] ? c : best));
}

function viaStudienkolleg(uni: University, p: Profile, skStatus: Status): UniVerdict {
  const field = fieldById(p.field);
  const wanted = uni.type === "uni" ? [field.uniCourse] : field.hawCourses;
  const sk = uni.studienkolleg ? studienkollegById(uni.studienkolleg) : undefined;
  if (!sk) {
    return {
      uni,
      status: "confirm",
      route: "Studienkolleg in another state",
      detail: `${uni.state} has no Studienkolleg in the consortium register. Attend one elsewhere; some universities favour graduates of their own state's Studienkolleg.`,
    };
  }
  const course = sk.courses.find((c) => wanted.includes(c));
  if (!course) {
    return {
      uni,
      status: "confirm",
      route: "Studienkolleg in another city",
      detail: `${sk.name} does not run a ${wanted.join("/")} course for ${field.name.toLowerCase()}. Pick a Studienkolleg that does.`,
    };
  }
  // The standard Studienkolleg steps are explained once in the UI; only exceptions get a detail line.
  return {
    uni,
    status: skStatus,
    route: `${sk.name}, ${course} course`,
    detail: sk.status === "recognised" ? "Privately run, so expect fees." : "",
  };
}
