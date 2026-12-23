import { Assessment } from "../../engine/assess";
import { LT_SUBJECT_MIN } from "../../engine/abroad";
import { APS_MIN_PERCENT } from "../../engine/eligibility";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useTween } from "../../hooks/useTween";
import { AnimatedGrade } from "../AnimatedGrade";
import { Bridge } from "../Bridge";
import { SubjectMeters } from "./SubjectMeters";

const de = (n: number) => n.toFixed(1).replace(".", ",");

export function HeroResult({ result, nmin }: { result: Assessment; nmin: number }) {
  return result.country === "de" ? <GermanHero result={result} nmin={nmin} /> : <AbroadHero result={result} />;
}

function GermanHero({ result, nmin }: { result: Assessment; nmin: number }) {
  const { percentage, conversion } = result;
  const grade = conversion?.grade ?? null;

  const subline =
    percentage === null ? "Waiting for your marks"
    : !result.nminValid ? "Set a valid pass mark to see the grade"
    : !conversion?.passed ? `Below the ${nmin}% pass mark`
    : `from ${percentage.toFixed(2)}%, formula gives ${conversion.raw.toFixed(3)}, cut to one decimal`;

  // Screen readers hear one summary after typing pauses, not every intermediate value.
  const announcement = useDebouncedValue(
    percentage === null ? "" :
      `${grade !== null ? `German grade ${de(grade)}` : "No passing German grade"}, from ${percentage.toFixed(2)} percent. ` +
      (percentage >= APS_MIN_PERCENT ? "Meets the APS minimum." : "Below the APS minimum."),
  );

  return (
    <section className="hero-result" aria-label="Your German grade">
      <div className="grade-block">
        <span className="grade-label">German grade</span>
        <AnimatedGrade value={grade} />
        <span className="grade-sub">{subline}</span>
      </div>
      <Bridge percentage={percentage} nmin={result.nminValid ? nmin : 33} grade={grade} raw={conversion?.raw ?? null} />
      {percentage !== null && (
        <p className={`callout ${percentage >= APS_MIN_PERCENT ? "ok" : "short"}`}>
          {percentage >= APS_MIN_PERCENT
            ? `You clear the ${APS_MIN_PERCENT}% Class XII minimum that applies from Winter Semester 2026/27.`
            : `You are ${(APS_MIN_PERCENT - percentage).toFixed(2)} points short of the ${APS_MIN_PERCENT}% Class XII minimum that applies from Winter Semester 2026/27.`}
        </p>
      )}
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </section>
  );
}

function AbroadHero({ result }: { result: Assessment }) {
  const { percentage, subjectChecks, country } = result;
  const shown = useTween(percentage);
  const low = subjectChecks?.filter((c) => !c.ok) ?? [];

  let callout: { tone: "ok" | "short" | "note"; text: string } | null = null;
  if (percentage !== null) {
    if (country === "it") {
      callout = { tone: "ok", text: "Class XII completes 12 years of schooling, which meets Italy's rule for a Bachelor's. Your language decides the rest." };
    } else if (!subjectChecks) {
      callout = { tone: "note", text: `Lithuanian universities check ${LT_SUBJECT_MIN}% in each entry subject. Enter your marks subject by subject to see each one.` };
    } else if (low.length === 0) {
      callout = { tone: "ok", text: `Every subject is at ${LT_SUBJECT_MIN}% or above, the minimum for each entry subject.` };
    } else {
      callout = { tone: "short", text: `${low.length} ${low.length === 1 ? "subject is" : "subjects are"} below ${LT_SUBJECT_MIN}%. That matters only if the programme counts ${low.length === 1 ? "it" : "them"} as entry subjects.` };
    }
  }

  const announcement = useDebouncedValue(percentage === null ? "" : `${percentage.toFixed(2)} percent overall. ${callout?.text ?? ""}`);

  return (
    <section className="hero-result" aria-label="Your Class XII result">
      <div className="grade-block">
        <span className="grade-label">Class XII overall</span>
        <span className={`grade ${shown === null ? "grade-empty" : ""}`}>
          {shown === null ? "–" : <>{shown.toFixed(1)}<span className="grade-unit">%</span></>}
        </span>
        <span className="grade-sub">
          {percentage === null ? "Waiting for your marks"
            : country === "lt" ? "Universities read each subject, not the overall score"
            : "Italy has no national grade conversion; each university ranks applicants itself"}
        </span>
      </div>
      {country === "lt" && subjectChecks ? (
        <SubjectMeters checks={subjectChecks} />
      ) : (
        <div className="hero-aside" aria-hidden={percentage === null}>
          {country === "lt"
            ? <p>{LT_SUBJECT_MIN}% in each entry subject, usually mathematics, a science or social science, and English.</p>
            : <p>12 years of schooling, a Declaration of Value or CIMEA statement, and B2 in the language you study in.</p>}
        </div>
      )}
      {callout && <p className={`callout ${callout.tone}`}>{callout.text}</p>}
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </section>
  );
}
