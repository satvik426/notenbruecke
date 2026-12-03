import { APS_MIN_PERCENT, Profile, Route } from "./eligibility";
import { fieldById } from "./fields";

export interface Step {
  title: string;
  detail: string;
}

const B1_OR_ABOVE = ["B1", "B2", "C1"];

/**
 * Ordered action plan derived from the route verdicts. Only steps that apply are returned,
 * in the order a student would do them.
 */
export function nextSteps(p: Profile, routes: Route[], marksNeeded: number | null): Step[] {
  const status = (id: Route["id"]) => routes.find((r) => r.id === id)!.status;
  const steps: Step[] = [];

  if (p.percentage < APS_MIN_PERCENT) {
    const gap = (APS_MIN_PERCENT - p.percentage).toFixed(2);
    steps.push({
      title: `Raise your Class XII score to ${APS_MIN_PERCENT}%`,
      detail:
        marksNeeded !== null
          ? `You need ${Math.ceil(marksNeeded)} more marks in total (${gap} points). Ask your board whether it offers an improvement exam.`
          : `You are ${gap} points short. Ask your board whether it offers an improvement exam.`,
    });
    if (status("jee") !== "confirm") return steps;
  }

  if (status("jee") === "confirm") {
    steps.push({
      title: "Ask APS India about the JEE route",
      detail: "Confirm in writing whether the 70% minimum applies to JEE Advanced applicants before you pay the APS fee.",
    });
  }

  const skOpen = status("studienkolleg") !== "no" && status("oneyear") !== "yes";
  if (skOpen && !B1_OR_ABOVE.includes(p.german)) {
    steps.push({
      title: "Reach German B1, ideally B2",
      detail: "Studienkolleg entrance tests are in German. Plan for this before anything else, since it takes the longest.",
    });
  }

  if (p.percentage >= APS_MIN_PERCENT || status("jee") === "confirm") {
    steps.push({
      title: "Apply for APS verification",
      detail: "Post A4 colour copies of the documents below to APS India. The fee is non-refundable, so check your route first.",
    });
  }

  if (skOpen && p.percentage >= APS_MIN_PERCENT) {
    const f = fieldById(p.field);
    steps.push({
      title: `Shortlist Studienkollegs with a ${f.uniCourse} course`,
      detail: "Each one sets its own entrance test date and deadline. Apply directly or through uni-assist, as each one says.",
    });
  } else if (status("oneyear") !== "no") {
    steps.push({
      title: "Shortlist programmes and check their grade cut-off",
      detail: "With direct entry you apply to the Bachelor's programme itself. Compare your German grade with each programme's NC.",
    });
  }

  return steps;
}
