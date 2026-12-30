import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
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
import { shareLink } from "../share";
import { prefersReducedMotion } from "../hooks/motion";

const EXAMPLE_MARKS = [78, 88, 81, 74, 92];

const COPY: Record<CountryId, { lede: string; routes: string; ready: string }> = {
  de: {
    lede: "Get your German grade, the routes open to you under the 2026 APS rule, and a verdict for 26 universities.",
    routes: "Routes into a German Bachelor's",
    ready: "your routes, next steps, documents and a verdict for 26 universities",
  },
  ie: {
    lede: "See which of eight Irish universities your marks reach, and what English proof each one takes.",
    routes: "Routes into an Irish Bachelor's",
    ready: "the minimum at eight Irish universities, your routes and the documents",
  },
  fr: {
    lede: "See whether a degree taught in French or in English is open to you, and how to apply through Campus France.",
    routes: "Routes into a French Bachelor's",
    ready: "your routes, the Campus France steps and the documents",
  },
  nl: {
    lede: "See whether your board and grades open universities of applied sciences, research universities, or both.",
    routes: "Routes into a Dutch Bachelor's",
    ready: "your level under the Dutch rules, the steps and the documents",
  },
  it: {
    lede: "See which degrees your languages open, and every step from Universitaly to the visa.",
    routes: "Routes into an Italian Bachelor's",
    ready: "your routes, the steps to a visa and the documents",
  },
  pl: {
    lede: "See how Poland recognises your certificate, which English tests count, and where the entrance exam comes in.",
    routes: "Routes into a Polish Bachelor's",
    ready: "your routes, the recognition steps and the documents",
  },
  at: {
    lede: "Check your marks against the 70% rule for Indian certificates, your German, and the competence check you sit in India.",
    routes: "Routes into an Austrian Bachelor's",
    ready: "your routes, the competence check and the documents",
  },
  hu: {
    lede: "See which universities take your board, whether the Stipendium Hungaricum scholarship is in reach, and how entrance exams work.",
    routes: "Routes into a Hungarian Bachelor's",
    ready: "your routes, the scholarship and the documents",
  },
  se: {
    lede: "See whether your Class XII gives you entry, whether your board's English paper replaces IELTS, and what the one national application needs.",
    routes: "Routes into a Swedish Bachelor's",
    ready: "your routes, the application dates and the documents",
  },
  fi: {
    lede: "See three ways in: the joint entrance exam, your Class XII marks, or the SAT.",
    routes: "Routes into a Finnish Bachelor's",
    ready: "your three routes, the dates and the documents",
  },
  lt: {
    lede: "Check every subject against the 60% entry minimum, and see what Lithuanian universities need from you.",
    routes: "Routes into a Lithuanian Bachelor's",
    ready: "each subject against the 60% minimum, your routes and the documents",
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
  // The form and the headline follow every keystroke; the long lists below catch up in the background.
  const settled = useDeferredValue(result);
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

  const latest = useRef(state);
  latest.current = state;
  const shareUrl = useCallback(() =>
    shareLink(window.location.origin + window.location.pathname, { ...latest.current, docs: [] }), []);

  const { routes } = settled;
  const copy = COPY[settled.country];
  return (
    <div className="page">
      <header className="masthead">
        <h1>
          Your Class XII marks, and the way to a Bachelor's in{" "}
          <em key={state.country} className="swap">{countryById(state.country).phrase}</em>
        </h1>
        <p className="lede">{COPY[state.country].lede} Nothing you enter leaves your browser.</p>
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
                : checked ? "Results update as you change your details." : "Free, and takes about two minutes."}
            </p>
          </div>
        </div>

        <div className="results" ref={resultsRef} tabIndex={-1} aria-label="Your results">
          {!routes ? (
            <section className="empty">
              <h2>Start with your marksheet</h2>
              <p>Type your marks and choose a subject area, then press Check eligibility to see {copy.ready}.</p>
              <button className="add" onClick={loadExample}>Fill in example marks</button>
            </section>
          ) : !checked ? (
            <section className="empty">
              <h2>Your marks are in</h2>
              <p>Check your subject area and languages, then see {copy.ready}.</p>
              <button className="add" onClick={check}>Check eligibility</button>
            </section>
          ) : (
            <div className="report" key={settled.country}>
              <NextSteps steps={settled.steps} shareUrl={shareUrl} />
              <RouteList routes={routes} title={copy.routes} />
              <GradeTargets targets={settled.targets} country={settled.country} />
              {settled.verdicts.length > 0 && (
                <UniversityList
                  verdicts={settled.verdicts}
                  showStudienkollegNote={routes.find((r) => r.id === "studienkolleg")?.status !== "no"}
                />
              )}
              <DocumentChecklist country={settled.country} docs={settled.docs} done={state.docs} onChange={(docs) => update({ docs })} />
            </div>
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
