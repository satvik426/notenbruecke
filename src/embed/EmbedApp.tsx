import { useEffect, useMemo, useRef, useState } from "react";
import { CountryPicker } from "../components/CountryPicker";
import { DocumentChecklist } from "../components/check/DocumentChecklist";
import { GradeTargets } from "../components/check/GradeTargets";
import { HeroResult } from "../components/check/HeroResult";
import { MarksheetStep } from "../components/check/MarksheetStep";
import { NextSteps } from "../components/check/NextSteps";
import { RouteList } from "../components/check/RouteList";
import { StudyStep } from "../components/check/StudyStep";
import { UniversityList } from "../components/check/UniversityList";
import { assess } from "../engine/assess";
import { boardById } from "../engine/boards";
import { countryById } from "../engine/countries";
import { checkedOn } from "../engine/sources";
import { Partner } from "../partners";
import { DEFAULTS, SavedState } from "../savedState";
import { LeadForm } from "./LeadForm";

/** Most agency visitors sit CBSE, so the form starts there. */
const START: SavedState = { ...DEFAULTS, board: "cbse", nmin: boardById("cbse").nmin };

const post = (message: object) => {
  // The parent is the agency's page. Only a height or an offset is sent, never anything the student typed.
  if (window.parent !== window) window.parent.postMessage(message, "*");
};

/** The check as an agency's visitors see it: one page, the agency's name and colour, and a form that reaches the agency. */
export function EmbedApp({ partner, page }: { partner: Partner; page: string }) {
  // Kept in memory only, so a shared or school computer never shows the previous student's marks.
  const [state, setState] = useState<SavedState>({ ...START, country: partner.countries[0] });
  const [checked, setChecked] = useState(false);
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState(false);
  const [reveal, setReveal] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const inputs = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);

  const result = useMemo(() => assess(state), [state]);
  const update = (patch: Partial<SavedState>) => setState((s) => ({ ...s, ...patch }));

  useEffect(() => {
    const el = root.current!;
    const observer = new ResizeObserver(() => post({ type: "notenbruecke:height", height: el.getBoundingClientRect().height }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => { if (result.routes) setMissing(false); }, [result.routes]);

  useEffect(() => {
    if (!reveal) return;
    const el = results.current!;
    el.focus({ preventScroll: true });
    if (window.parent === window) el.scrollIntoView({ block: "start" });
    // Wait a frame, so the page has grown before the agency's page scrolls to the results.
    else requestAnimationFrame(() => post({ type: "notenbruecke:scroll", top: el.getBoundingClientRect().top + window.scrollY }));
  }, [reveal]);

  const check = () => {
    if (!result.routes) {
      setMissing(true);
      inputs.current?.querySelector<HTMLInputElement>("input[type=number]")?.focus();
      return;
    }
    setChecked(true);
    setReveal((n) => n + 1);
  };

  const { routes } = result;
  const country = countryById(state.country).phrase;
  const locked = partner.gate && !sent;

  return (
    <div className="embed-page" ref={root}>
      {partner.demo && <p className="preview-note no-print">Preview. Nothing you send here reaches anyone.</p>}
      <header className="embed-head">
        {partner.logo
          ? <img className="embed-logo" src={partner.logo} alt={partner.name} />
          : <p className="embed-name">{partner.name}</p>}
        <h1>Can you study in {country} with your Class XII marks?</h1>
        <p className="lede">
          Enter your CBSE, ISC, NIOS or state board marks to see which routes are open.
          Your marks stay in your browser unless you choose to send them to {partner.name}.
        </p>
        {partner.countries.length > 1 && (
          <CountryPicker value={state.country} onChange={(c) => update({ country: c })} options={partner.countries} />
        )}
      </header>

      <div className="columns">
        <div className="inputs no-print" ref={inputs}>
          <MarksheetStep state={state} result={result} update={update}
            onRemoveRow={(row) => update({ subjects: state.subjects.filter((r) => r.id !== row.id) })}
            onReset={() => { setState({ ...START, country: state.country }); setChecked(false); }} />
          <StudyStep state={state} update={update} />
          <div className="check-action">
            <button className="primary" onClick={check} aria-describedby="check-hint">Check eligibility</button>
            <p id="check-hint" className={missing ? "check-hint error" : "check-hint"} aria-live="polite">
              {missing ? "Enter the marks for at least one subject, or your overall percentage, first."
                : checked ? "Results update as you change your details." : "Free, and takes about two minutes."}
            </p>
          </div>
        </div>

        <div className="results" ref={results} tabIndex={-1} aria-label="Your results">
          <HeroResult result={result} nmin={state.nmin} />
          {checked && routes && (
            <>
              <RouteList routes={routes} title={`Routes into a Bachelor's in ${country}`} />
              <LeadForm partner={partner} state={state} page={page} locked={locked} sent={sent} onSent={() => setSent(true)} />
              {!locked && (
                <>
                  <NextSteps steps={result.steps} />
                  <GradeTargets targets={result.targets} country={state.country} />
                  {result.verdicts.length > 0 && (
                    <UniversityList verdicts={result.verdicts}
                      showStudienkollegNote={routes.find((r) => r.id === "studienkolleg")?.status !== "no"} />
                  )}
                  <DocumentChecklist country={state.country} docs={result.docs} done={state.docs} onChange={(docs) => update({ docs })} />
                </>
              )}
            </>
          )}
        </div>
      </div>

      <footer className="embed-foot">
        Guidance, not an admission decision: each university decides admission. Rules for {country} last checked {checkedOn(state.country)}.{" "}
        <a href="/#/method" target="_blank" rel="noopener">Method and sources</a>
      </footer>
    </div>
  );
}
