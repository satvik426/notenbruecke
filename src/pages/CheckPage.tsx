import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DocumentChecklist } from "../components/check/DocumentChecklist";
import { GradeTargets } from "../components/check/GradeTargets";
import { HeroResult } from "../components/check/HeroResult";
import { MarksheetStep } from "../components/check/MarksheetStep";
import { NextSteps } from "../components/check/NextSteps";
import { RouteList } from "../components/check/RouteList";
import { SopCard } from "../components/check/SopCard";
import { StudyStep } from "../components/check/StudyStep";
import { UniversityList } from "../components/check/UniversityList";
import { Toast } from "../components/Toast";
import { assess } from "../engine/assess";
import { UNIVERSITIES } from "../engine/universities";
import { useFormState } from "../hooks/useFormState";
import { DEFAULT_SUBJECTS, DEFAULTS, SavedState, SubjectRow } from "../savedState";
import { encodeState } from "../share";
import { prefersReducedMotion } from "../hooks/motion";

const EXAMPLE_MARKS = [78, 88, 81, 74, 92];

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
    withUndo("Form cleared", { ...DEFAULTS, docs: state.docs });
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
  return (
    <div className="page">
      <header className="masthead">
        <h1>Class XII marks to German grade, and the route to a Bachelor's in Germany</h1>
        <p className="lede">
          For students, parents, teachers and counsellors. Enter a NIOS, CBSE, ISC or state board marksheet to get the
          German grade, the entry routes open under the 2026 APS rules, the documents to collect and a verdict for{" "}
          {UNIVERSITIES.length} universities. Nothing you enter leaves your browser.
        </p>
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
                : checked ? "Results update as you change your details." : "Shows your routes, grade milestones, universities and documents."}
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
              <p>Finish your details, then press Check eligibility to see your routes, grade milestones and a verdict for {UNIVERSITIES.length} universities.</p>
              <button className="add" onClick={check}>Check eligibility</button>
            </section>
          ) : (
            <>
              <NextSteps steps={result.steps} shareUrl={shareUrl} />
              <RouteList routes={routes} />
              <GradeTargets targets={result.targets} />
              <UniversityList
                verdicts={result.verdicts}
                showStudienkollegNote={routes.find((r) => r.id === "studienkolleg")?.status !== "no"}
              />
              <DocumentChecklist docs={result.docs} done={state.docs} onChange={(docs) => update({ docs })} />
              {result.sop && <SopCard text={result.sop} />}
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
