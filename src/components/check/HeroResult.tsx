import { Assessment } from "../../engine/assess";
import { APS_MIN_PERCENT } from "../../engine/eligibility";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { AnimatedGrade } from "../AnimatedGrade";
import { Bridge } from "../Bridge";

const de = (n: number) => n.toFixed(1).replace(".", ",");

export function HeroResult({ result, nmin }: { result: Assessment; nmin: number }) {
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
        <p className={`aps-callout ${percentage >= APS_MIN_PERCENT ? "ok" : "short"}`}>
          {percentage >= APS_MIN_PERCENT
            ? `You clear the ${APS_MIN_PERCENT}% Class XII minimum that applies from Winter Semester 2026/27.`
            : `You are ${(APS_MIN_PERCENT - percentage).toFixed(2)} points short of the ${APS_MIN_PERCENT}% Class XII minimum that applies from Winter Semester 2026/27.`}
        </p>
      )}
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </section>
  );
}
