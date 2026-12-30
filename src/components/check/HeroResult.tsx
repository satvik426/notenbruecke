import { Assessment } from "../../engine/assess";
import { LT_SUBJECT_MIN } from "../../engine/abroad";
import { APS_MIN_PERCENT, Route } from "../../engine/eligibility";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { AnimatedNumber } from "../AnimatedNumber";
import { Bridge } from "../Bridge";
import { SubjectMeters } from "./SubjectMeters";

const de = (n: number) => n.toFixed(1).replace(".", ",");
/** A grade while it counts, rounded so the last frame equals the exact value. */
const grading = (n: number) => de(Math.round(n * 10) / 10);
const percent = (n: number) => n.toFixed(1);

export function HeroResult({ result, nmin }: { result: Assessment; nmin: number }) {
  return result.country === "de" ? <GermanHero result={result} nmin={nmin} /> : <AbroadHero result={result} />;
}

function GermanHero({ result, nmin }: { result: Assessment; nmin: number }) {
  const { percentage, conversion } = result;
  const grade = conversion?.grade ?? null;

  const subline =
    percentage === null ? "Enter your marks to see it"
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
        <span className={`grade ${grade === null ? "grade-empty" : ""}`}>{grade === null ? "–" : <AnimatedNumber value={grade} format={grading} />}</span>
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

interface Callout { tone: "ok" | "short" | "note"; text: string }

/** What decides entry in each country: a line under the percentage, the rule beside it and a verdict on these marks. */
function abroadCopy(result: Assessment): { sub: string; rule: string; callout: Callout } {
  const { country, subjectChecks, targets } = result;
  const status = (id: Route["id"]) => result.routes?.find((r) => r.id === id)?.status;

  switch (country) {
    case "ie": {
      const reached = targets.filter((t) => t.reached).length;
      return {
        sub: "Some Irish universities count only your best five subjects",
        rule: "Each university sets its own minimum, from 65% to 80%, and competitive courses ask for more.",
        callout: reached && status("ie-entry") === "confirm"
          ? { tone: "note", text: `Your marks are high enough at ${reached} of the ${targets.length} Irish universities below, but none of them names NIOS. Ask before you apply.` }
          : reached
          ? { tone: "ok", text: `Your marks reach the lowest published minimum at ${reached} of the ${targets.length} Irish universities listed below.` }
          : status("ie-foundation") !== "no"
            ? { tone: "note", text: "Your marks are below first-year entry, but high enough for a foundation year." }
            : { tone: "short", text: "Your marks are below what Irish universities publish for first-year or foundation entry." },
      };
    }
    case "nl":
      return {
        sub: "Dutch universities read five relevant subjects, not the overall score",
        rule: "A pass in five subjects opens universities of applied sciences. Research universities want top grades in five.",
        callout: status("nl-wo") === "yes"
          ? { tone: "ok", text: "Your Class XII compares with the level for research universities as well as universities of applied sciences." }
          : status("nl-hbo") === "yes"
            ? { tone: "ok", text: "Your Class XII compares with the level for universities of applied sciences. See below for research universities." }
            : status("nl-hbo") === "no"
              ? { tone: "short", text: "You need a pass in at least five relevant subjects." }
              : { tone: "note", text: "Enter five subjects with their marks to check the Dutch rule." },
      };
    case "fr":
      return {
        sub: "France publishes no minimum percentage for Class XII",
        rule: "A passed Class XII, an Études en France application, and French at B2 or a programme in English.",
        callout: result.routes?.some((r) => r.status !== "no")
          ? { tone: result.board === "nios" ? "note" : "ok", text: result.board === "nios" ? "A passed Class XII lets you apply, but ask Campus France India how it treats NIOS first." : "A passed Class XII lets you apply. Your language and your file decide the rest." }
          : { tone: "short", text: "You need a passed Class XII certificate to apply." },
      };
    case "pl":
      return {
        sub: "Poland sets no national minimum percentage",
        rule: "A recognition statement from NAWA, a listed B2 certificate, and the university's entrance exam.",
        callout: status("pl-entry") === "confirm"
          ? { tone: "note", text: "NAWA decides whether your NIOS certificate gives you the right to apply. The entrance exam and your B2 certificate come after that." }
          : status("pl-entry") === "yes"
          ? { tone: "ok", text: "A passed Class XII gives you the right to apply. The entrance exam and your B2 certificate decide the rest." }
          : { tone: "short", text: "You need a passed Class XII certificate to apply." },
      };
    case "at":
      return {
        sub: "Austrian universities set 70% for Indian certificates",
        rule: "70% overall, a competence check in India, and German at C1 for programmes in German.",
        callout: status("at-entry") === "yes"
          ? { tone: "ok", text: "Your marks meet the 70% rule. The competence check and your German come next." }
          : status("at-entry") === "confirm"
            ? { tone: "note", text: "Your marks meet the 70% rule, but one point needs checking. See the first route below." }
            : { tone: "short", text: "Vienna and Graz process Indian applications from 70% overall." },
      };
    case "hu":
      return {
        sub: "Universities look at your subjects and test you online",
        rule: "Five academic subjects with mathematics, English at B2 and an online entrance exam.",
        callout: status("hu-scholarship") !== "no"
          ? { tone: "ok", text: "Your marks are high enough for the last Stipendium Hungaricum call. The deadline is 1 February 2027." }
          : status("hu-entry") !== "no"
            ? { tone: "note", text: "You can apply as a tuition-paying student. The scholarship asked for 60% in its last Indian call." }
            : { tone: "short", text: "You need a passed Class XII certificate to apply." },
      };
    case "se":
      return {
        sub: "Sweden publishes no minimum percentage",
        rule: "A passed Class XII with mathematics, English at IELTS 6.5 or your board's English paper, and one national application.",
        callout: status("se-entry") === "yes"
          ? { tone: "ok", text: "Your Class XII gives you general eligibility. Places go to the highest marks." }
          : status("se-entry") === "confirm"
            ? { tone: "note", text: "Your Class XII can give you entry, but one point needs checking. See the first route below." }
            : { tone: "short", text: "You need a passed Class XII certificate to apply." },
      };
    case "fi":
      return {
        sub: "Most programmes admit by entrance exam, not by percentage",
        rule: "The joint online exam, your marks at some universities, or the SAT.",
        callout: status("fi-marks") === "yes"
          ? { tone: "ok", text: "Your marks are high enough for direct admission rounds such as Turku UAS. The joint exam is open to you as well." }
          : status("fi-exam") === "yes"
            ? { tone: "ok", text: "The joint entrance exam is open to you. Your percentage does not decide there." }
            : status("fi-exam") === "confirm"
              ? { tone: "note", text: "The joint exam should be open to you, but the Finnish lists do not name NIOS. Ask before you pay the fee." }
              : { tone: "short", text: "You need a passed Class XII certificate to apply." },
      };
    case "lt": {
      const low = subjectChecks?.filter((c) => !c.ok) ?? [];
      return {
        sub: "Universities read each subject, not the overall score",
        rule: `${LT_SUBJECT_MIN}% in each entry subject, usually mathematics, a science or social science, and English.`,
        callout: !subjectChecks
          ? { tone: "note", text: `Lithuanian universities check ${LT_SUBJECT_MIN}% in each entry subject. Enter your marks subject by subject to see each one.` }
          : low.length === 0
            ? { tone: "ok", text: `Every subject is at ${LT_SUBJECT_MIN}% or above, the minimum for each entry subject.` }
            : { tone: "short", text: `${low.length} ${low.length === 1 ? "subject is" : "subjects are"} below ${LT_SUBJECT_MIN}%. That matters only if the programme counts ${low.length === 1 ? "it" : "them"} as entry subjects.` },
      };
    }
    default:
      return {
        sub: "Italy has no national grade conversion; each university ranks applicants itself",
        rule: "12 years of schooling, a Declaration of Value or CIMEA statement, and B2 in the language you study in.",
        callout: { tone: "ok", text: "Class XII completes 12 years of schooling, which meets Italy's rule for a Bachelor's. Your language decides the rest." },
      };
  }
}

function AbroadHero({ result }: { result: Assessment }) {
  const { percentage, subjectChecks } = result;
  const { sub, rule, callout } = abroadCopy(result);
  const announcement = useDebouncedValue(percentage === null ? "" : `${percentage.toFixed(2)} percent overall. ${callout.text}`);

  return (
    <section className="hero-result" aria-label="Your Class XII result">
      <div className="grade-block">
        <span className="grade-label">Class XII overall</span>
        <span className={`grade ${percentage === null ? "grade-empty" : ""}`}>
          {percentage === null ? "–" : <><AnimatedNumber value={percentage} format={percent} /><span className="grade-unit">%</span></>}
        </span>
        <span className="grade-sub">{percentage === null ? "Enter your marks to see it" : sub}</span>
      </div>
      {subjectChecks
        ? <SubjectMeters checks={subjectChecks} />
        : <p className="hero-rule">{rule}</p>}
      {percentage !== null && <p className={`callout ${callout.tone}`}>{callout.text}</p>}
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </section>
  );
}
