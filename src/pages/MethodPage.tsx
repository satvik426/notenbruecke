import { bavarian } from "../engine/bavarian";
import { APS_MIN_PERCENT } from "../engine/eligibility";
import { COUNTRIES } from "../engine/countries";
import { checkedOn, SOURCES_BY_COUNTRY } from "../engine/sources";
import { LT_SUBJECT_MIN } from "../engine/abroad";

const de = (g: number) => g.toFixed(1).replace(".", ",");

export function MethodPage() {
  const ex = bavarian(85);

  return (
    <div className="page">
      <header className="masthead">
        <h1>Method and <em>sources</em></h1>
        <p className="lede">
          How Notenbrücke turns a marksheet into a German grade and an entry route, and how it reads the rules of ten other countries, set out so a teacher, counsellor or
          admissions officer can check each step. The date each country was last checked stands beside its sources.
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

        <h2>7. Ireland</h2>
        <p>
          Ireland has no national rule for Class XII. Each university publishes its own minimum, and the tool compares your
          marks with the lowest figure from eight of them: Galway 65%, Limerick, Maynooth, TU Dublin and UCD 70%, UCC 75%, DCU
          and Trinity 80%. Competitive courses ask for more.
        </p>
        <ul>
          <li><strong>Which marks count.</strong> Maynooth, UCD and UCC average your best five subjects, so the tool does too for those three. The others get your overall percentage. Limerick averages Class X and XII together, which the tool cannot see.</li>
          <li><strong>Boards.</strong> TU Dublin asks for 80% from most state boards. UCD publishes figures for CBSE and CISCE only. No page names NIOS, so the tool never reports a NIOS result as settled.</li>
          <li><strong>English.</strong> IELTS 6.5 at Galway, UCC and Trinity, 6.0 at TU Dublin. UCD accepts 80% in CBSE or ISC English instead.</li>
        </ul>

        <h2>8. The Netherlands</h2>
        <p>
          Nuffic, the Dutch organisation for diploma recognition, compares Class XII with two Dutch school diplomas. A pass in five
          relevant subjects compares with HAVO, the level for universities of applied sciences. Research universities
          need VWO level, which depends on the board:
        </p>
        <ul>
          <li><strong>CBSE.</strong> A1, A2 or B1 in five subjects. These grades are ranks: A1 goes to the top eighth of passed candidates in a subject. They cannot be worked out from marks, so the tool asks for them.</li>
          <li><strong>ISC.</strong> An average of 75% in five subjects. Radboud and TU Delft want 75% in each.</li>
          <li><strong>NIOS.</strong> A, B or C in five subjects. Maastricht lists this; Radboud and TU Delft do not name NIOS.</li>
          <li><strong>State boards.</strong> HAVO level only, with an exception at Maastricht for the Intermediate Examination Certificate at 75%.</li>
        </ul>

        <h2>9. France</h2>
        <p>
          France publishes no minimum percentage. Everyone who lives in India applies through the Études en France platform, which
          runs from the application to the visa and costs INR 20,000. First-year places at public universities use the preliminary
          admission request (DAP).
        </p>
        <ul>
          <li><strong>Deadline.</strong> For 2027/28, Campus France India and the ministry give 15 January 2027. The general Campus France site still shows 15 December 2026, so confirm the date in your account.</li>
          <li><strong>French.</strong> A TCF test with the application, unless you hold a diploma at B2 or above.</li>
          <li><strong>English.</strong> Programmes taught in English need no French. Campus France says most institutes do not insist on IELTS or TOEFL.</li>
        </ul>

        <h2>10. Poland</h2>
        <p>
          The rules changed on 1 July 2025. Poland sets no minimum percentage, but an applicant with an Indian certificate now needs three things:
        </p>
        <ul>
          <li><strong>Recognition.</strong> An individual statement from NAWA, free and online. NAWA lists India's Standard 12 and Higher Secondary certificates as giving the right to apply.</li>
          <li><strong>Entrance exam.</strong> Required by law, and set by each university.</li>
          <li><strong>Language.</strong> B2 shown by a document on a closed official list, such as IELTS 5.5. A school letter about teaching in English is not on it.</li>
        </ul>

        <h2>11. Austria</h2>
        <p>
          Vienna and Graz process an Indian Class XII from 70% of the maximum marks. Graz also wants 50% in every subject and six
          general subjects, among them two languages, mathematics, a science and a humanities subject.
        </p>
        <ul>
          <li><strong>Competence check.</strong> Vienna, Graz and TU Graz require it before you apply. It takes place in person at VFS Education Services in India and is passed with 50%.</li>
          <li><strong>German.</strong> TU Wien and TU Graz ask for A2 with the application and C1 before a programme in German starts.</li>
        </ul>

        <h2>12. Hungary</h2>
        <p>
          The University of Pécs lists CBSE, ISC, NIOS and state board certificates with five academic subjects including mathematics,
          but not the commerce stream. BME asks for 70% overall, Corvinus sets no minimum. Most universities test applicants online.
        </p>
        <ul>
          <li><strong>Scholarship.</strong> The Stipendium Hungaricum portal moved its deadline for 2027/28 to 1 February 2027. India's nomination runs through the UGC. Its last notice asked for 60%; the new one was not out when we checked, so the tool never shows the scholarship as settled.</li>
          <li><strong>English.</strong> IELTS 5.5 at BME and Debrecen, 6.0 at ELTE and Corvinus.</li>
        </ul>

        <h2>13. Sweden</h2>
        <p>
          A Class XII certificate from a nationally recognised board gives general eligibility, with a pass in mathematics in
          Class XII or Class X. There is no minimum percentage; applicants are ranked by merit.
        </p>
        <ul>
          <li><strong>English.</strong> The English paper of CBSE or ISC meets the requirement. Other boards need the language of instruction stated on the certificate itself, or IELTS 6.5.</li>
          <li><strong>Documents.</strong> The board's stamp and signature are required. Files signed only through DigiLocker are refused.</li>
        </ul>

        <h2>14. Finland</h2>
        <p>There are three ways into a programme in English, and one certificate can use all of them.</p>
        <ul>
          <li><strong>Joint exam.</strong> Any Class XII that opens university in India is enough to sit the International UAS Exam. IELTS 6.0 is required; a school letter is not accepted.</li>
          <li><strong>Marks.</strong> Turku UAS takes 60% overall and in mathematics or economics from CBSE and ISC, and 80% from state boards. Arcada takes CBSE and ISC at 60%. Neither names NIOS.</li>
          <li><strong>SAT.</strong> Each university sets its own score.</li>
        </ul>

        <h2 className="unnumbered">What the tool does not decide</h2>
        <p>
          APS India verifies documents for Germany; universities, Studienkollegs and, for Italy, consulates decide. Treat every verdict as orientation
          and confirm it with the institution before paying fees or making plans.
        </p>

        <h2 className="unnumbered">Sources</h2>
        {COUNTRIES.map(({ id, name }) => (
          <div key={id}>
            <h3>{name}</h3>
            <p className="hint">Last checked {checkedOn(id)}</p>
            <ul>
              {SOURCES_BY_COUNTRY[id].map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}
            </ul>
          </div>
        ))}
      </article>
    </div>
  );
}
