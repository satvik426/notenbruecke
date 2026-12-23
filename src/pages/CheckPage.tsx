import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DocumentChecklist } from "../components/check/DocumentChecklist";
import { GradeTargets } from "../components/check/GradeTargets";
import { HeroResult } from "../components/check/HeroResult";
import { MarksheetStep } from "../components/check/MarksheetStep";
import { NextSteps } from "../components/check/NextSteps";
import { RouteList } from "../components/check/RouteList";
import { StudyStep } from "../components/check/StudyStep";
import { UniversityList } from "../components/check/UniversityList";
import { Toast } from "../components/Toast";
import { CountryPicker } from "../components/CountryPicker";
import { CountryId, countryById } from "../engine/countries";
import { assess } from "../engine/assess";
import { useFormState } from "../hooks/useFormState";
import { DEFAULT_SUBJECTS, DEFAULTS, SavedState, SubjectRow } from "../savedState";
import { encodeState } from "../share";
import { prefersReducedMotion } from "../hooks/motion";

const EXAMPLE_MARKS = [78, 88, 81, 74, 92];

const COPY: Record<CountryId, { lede: string; routes: string; ready: string; hint: string }> = {
  de: {
    lede: "Enter a NIOS, CBSE, ISC or state board marksheet to get the German grade, the entry routes open under the 2026 APS rules, the documents to collect and a verdict for 26 universities.",
    routes: "Routes into a German Bachelor's",
    ready: "your routes, grade milestones and a verdict for 26 universities",
    hint: "Shows your routes, grade milestones, universities and documents.",
  },
  lt: {
    lede: "Enter a NIOS, CBSE, ISC or state board marksheet to check every subject against the 60% entry minimum, your English requirement and the documents Lithuanian universities ask for.",
    routes: "Routes into a Lithuanian Bachelor's",
    ready: "each subject against the 60% minimum, your routes and the documents",
    hint: "Shows each subject against the minimum, your routes and documents.",
  },
  it: {
    lede: "Enter a NIOS, CBSE, ISC or state board marksheet to see which Italian programmes your Class XII and languages open, the steps from Universitaly to the visa, and the documents to collect.",
    routes: "Routes into an Italian Bachelor's",
    ready: "your routes, the steps to a visa and the documents",
    hint: "Shows your routes, the steps from Universitaly to the visa, and documents.",
  },
};

interface Undo {
  id: number;
  message: string;
  previous: SavedState;
  wasChecked: boolean;
}

export function CheckPage() {
  const [state, setState] = useFormState();
  const [undo, setUndo] = useState<Undo | null>(null);

  const result = useMemo(() => assess(state), [state]);
  // Results stay hidden until the student presses Check, unless they arrive with marks already
  // filled in (a saved visit or a shared link). After that they follow every edit live.
  const [checked, setChecked] = useState(() => result.routes !== null);
  const [missing, setMissing] = useState(false);
  const [revealCount, setRevealCount] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const inputsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!revealCount) return;
    const el = resultsRef.current;
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  }, [revealCount]);

  useEffect(() => { if (result.routes) setMissing(false); }, [result.routes]);

  const check = () => {
    if (!result.routes) {
      setMissing(true);
      inputsRef.current?.querySelector<HTMLInputElement>("input:not([type=checkbox]):not([type=radio])")?.focus();
      return;
    }
    setChecked(true);
    setRevealCount((n) => n + 1);
  };
  const update = useCallback((patch: Partial<SavedState>) => setState((s) => ({ ...s, ...patch })), [setState]);

  /** Applies an edit that loses data, and offers a way back instead of asking first. */
  const withUndo = (message: string, next: SavedState) => {
    setUndo({ id: Date.now(), message, previous: state, wasChecked: checked });
    setState(next);
  };
  const dismissUndo = useCallback(() => setUndo(null), []);

  const removeRow = (row: SubjectRow) =>
    withUndo(`Removed ${row.name || "a subject"}`, { ...state, subjects: state.subjects.filter((r) => r.id !== row.id) });
  const reset = () => {
    withUndo("Form cleared", { ...DEFAULTS, country: state.country, docs: state.docs });
    setChecked(false);
  };
  const loadExample = () => {
    update({ mode: "subjects", subjects: DEFAULT_SUBJECTS.map((row, i) => ({ ...row, marks: EXAMPLE_MARKS[i] })) });
    setChecked(true);
    setRevealCount((n) => n + 1);
  };

  const shareUrl = () =>
    `${window.location.origin}${window.location.pathname}?r=${encodeState({ ...state, docs: [] })}#/`;

  const { routes } = result;
  const copy = COPY[state.country];
  return (
    <div className="page">
      <header className="masthead">
        <h1>
          Your Class XII marks, and the way to a Bachelor's in{" "}
          <em key={state.country} className="swap">{countryById(state.country).name}</em>
        </h1>
        <p className="lede">{copy.lede} Nothing you enter leaves your browser.</p>
        <div className="picker no-print">
          <span className="picker-label" aria-hidden="true">Study in</span>
          <CountryPicker value={state.country} onChange={(country) => update({ country })} />
        </div>
      </header>

      <HeroResult result={result} nmin={state.nmin} />

      <div className="columns">
        <div className="inputs no-print" ref={inputsRef}>
          <MarksheetStep state={state} result={result} update={update} onRemoveRow={removeRow} onReset={reset} />
          <StudyStep state={state} update={update} />
          <div className="check-action">
            <button className="primary" onClick={check} aria-describedby="check-hint">Check eligibility</button>
            <p id="check-hint" className={missing ? "check-hint error" : "check-hint"} aria-live="polite">
              {missing
                ? "Enter the marks for at least one subject, or your overall percentage, first."
                : checked ? "Results update as you change your details." : copy.hint}
            </p>
          </div>
        </div>

        <div className="results" ref={resultsRef} tabIndex={-1} aria-label="Your results">
          {!routes ? (
            <section className="empty">
              <h2>Your routes appear here</h2>
              <p>Enter your marks on the left, then press Check eligibility.</p>
              <button className="add" onClick={loadExample}>Try it with example marks</button>
            </section>
          ) : !checked ? (
            <section className="empty">
              <h2>Ready when you are</h2>
              <p>Finish your details, then press Check eligibility to see {copy.ready}.</p>
              <button className="add" onClick={check}>Check eligibility</button>
            </section>
          ) : (
            <>
              <NextSteps steps={result.steps} shareUrl={shareUrl} />
              <RouteList routes={routes} title={copy.routes} />
              <GradeTargets targets={result.targets} />
              {result.verdicts.length > 0 && (
                <UniversityList
                  verdicts={result.verdicts}
                  showStudienkollegNote={routes.find((r) => r.id === "studienkolleg")?.status !== "no"}
                />
              )}
              <DocumentChecklist country={state.country} docs={result.docs} done={state.docs} onChange={(docs) => update({ docs })} />
            </>
          )}
        </div>
      </div>

      {undo && (
        <Toast key={undo.id} message={undo.message} actionLabel="Undo" onDismiss={dismissUndo}
          onAction={() => { setState(undo.previous); setChecked(undo.wasChecked); setUndo(null); }} />
      )}
    </div>
  );
}
