import { bavarian } from "../engine/bavarian";
import { APS_MIN_PERCENT } from "../engine/eligibility";
import { CHECKED, SOURCES, SOURCES_IT, SOURCES_LT } from "../engine/sources";
import { LT_SUBJECT_MIN } from "../engine/abroad";

const de = (g: number) => g.toFixed(1).replace(".", ",");

export function MethodPage() {
  const ex = bavarian(85);

  return (
    <div className="page">
      <header className="masthead">
        <h1>Method and <em>sources</em></h1>
        <p className="lede">
          How Notenbrücke turns a marksheet into a German grade and an entry route, and how it reads the rules for Lithuania and Italy, set out so a teacher, counsellor or
          admissions officer can check each step. Rules last checked {CHECKED}.
        </p>
      </header>

      <article className="prose">
        <h2>1. Overall percentage</h2>
        <p>
          Every subject on the Class XII marksheet counts, additional subjects included: total marks obtained divided by
          total maximum marks. The KMK agreement combines individual grades as a weighted arithmetic mean, and APS India
          defines its minimum as a share of the maximum achievable overall marks.
        </p>

        <h2>2. Conversion to the German grade</h2>
        <div className="formula" role="img" aria-label="x equals 1 plus 3 times the fraction N max minus N d over N max minus N min">
          <span>x = 1 + 3 ×</span>
          <span className="frac">
            <span>N<sub>max</sub> − N<sub>d</sub></span>
            <span>N<sub>max</sub> − N<sub>min</sub></span>
          </span>
        </div>
        <dl className="defs">
          <dt>x</dt><dd>German grade, 1,0 best and 4,0 the lowest pass</dd>
          <dt>N<sub>max</sub></dt><dd>Best possible mark: 100</dd>
          <dt>N<sub>min</sub></dt><dd>Lowest pass mark on the marksheet. anabin notes it is commonly 33% and sometimes 40%, and that 33% can be assumed when the marksheet does not say.</dd>
          <dt>N<sub>d</sub></dt><dd>The overall percentage from step 1</dd>
        </dl>
        <p>
          The KMK agreement (section 4, paragraph 4) fixes the grade to one decimal place and states that it is not rounded,
          so the result is truncated.
        </p>
        <p className="example">
          Example: 85% with a 33% pass mark gives 1 + 3 × 15 / 67 = {ex.raw.toFixed(4)}, recorded as {de(ex.grade!)}.
          Rounding would have produced 1,7.
        </p>

        <h2>3. Entry routes</h2>
        <p>From Winter Semester 2026/27, Class XII must show at least {APS_MIN_PERCENT}% of the maximum overall marks, whatever the board (APS India notice of 23 February 2026; anabin updated 15 March 2026).</p>
        <ul>
          <li><strong>Studienkolleg.</strong> Class XII at {APS_MIN_PERCENT}% or above plus an APS certificate gives subject-restricted admission through a Studienkolleg and its Feststellungsprüfung.</li>
          <li><strong>One year of study in India.</strong> The same minimum, an APS certificate and one successfully completed year of a recognised Bachelor's programme give direct subject-restricted admission in that field and closely related ones.</li>
          <li><strong>JEE Advanced.</strong> DAAD India states that a JEE Advanced result allows direct admission to technical subjects. The 2026 APS notice does not say whether the {APS_MIN_PERCENT}% minimum applies, so the tool reports this route as needing confirmation.</li>
        </ul>

        <h2>4. University verdicts</h2>
        <p>
          Each university is matched to the Studienkolleg linked to it, and the course for the chosen subject area (T, M, W,
          G or S, with TI and WW at universities of applied sciences) is checked against the register of the consortium of
          German Studienkollegs. Programme grade cut-offs (numerus clausus) change every semester and are not modelled.
        </p>

        <h2>5. Lithuania</h2>
        <p>
          Indian applicants apply to the university directly for a place taught in English and pay tuition; the
          state-funded admission run by LAMA BPO, and the SKVC grade conversion that goes with it, are for EU and
          resident applicants. Universities check each entry subject rather than the overall score.
        </p>
        <ul>
          <li><strong>Subjects.</strong> At least {LT_SUBJECT_MIN}% in each entry subject (VILNIUS TECH lists mathematics, a science or social science, and English for India; KTU asks for more than {LT_SUBJECT_MIN}%). The tool checks every subject you enter and leaves it to you which ones your programme counts.</li>
          <li><strong>English.</strong> B2, for example IELTS 5.5 or TOEFL iBT 75 at KTU. Studies fully in English can replace a test where the university accepts a school letter.</li>
          <li><strong>Recognition.</strong> SKVC asks Indian applicants for the apostilled original Class XII certificate with marksheet. Recognition is free.</li>
        </ul>

        <h2>6. Italy</h2>
        <p>
          Italy has no national formula for converting foreign school grades, so the tool shows your percentage as it is.
          Under the procedures of the Ministry of University and Research for 2026/27 and 2027/28, access depends on:
        </p>
        <ul>
          <li><strong>Schooling.</strong> A secondary diploma after at least 12 years of schooling, which Class XII is.</li>
          <li><strong>Comparability.</strong> A CIMEA statement of comparability or a Declaration of Value from the Italian consulate, as the university chooses.</li>
          <li><strong>Language.</strong> Italian at B2 for programmes taught in Italian (B1 for foundation courses), or a B2 certificate in the language the programme is taught in.</li>
          <li><strong>Pre-enrolment.</strong> Through Universitaly before the visa. The visa deadline for 2027/28 is 31 October 2027; universities may set earlier dates.</li>
        </ul>

        <h2 className="unnumbered">What the tool does not decide</h2>
        <p>
          APS India verifies documents for Germany; universities, Studienkollegs and, for Italy, consulates decide. Treat every verdict as orientation
          and confirm it with the institution before paying fees or making plans.
        </p>

        <h2 className="unnumbered">Sources</h2>
        {([["Germany", SOURCES], ["Lithuania", SOURCES_LT], ["Italy", SOURCES_IT]] as const).map(([name, list]) => (
          <div key={name}>
            <h3>{name}</h3>
            <ul>
              {list.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}
            </ul>
          </div>
        ))}
      </article>
    </div>
  );
}
