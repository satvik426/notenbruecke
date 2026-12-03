import { useCallback, useMemo, useState } from "react";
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

const EXAMPLE_MARKS = [78, 88, 81, 74, 92];

interface Undo {
  id: number;
  message: string;
  previous: SavedState;
}

export function CheckPage() {
  const [state, setState] = useFormState();
  const [undo, setUndo] = useState<Undo | null>(null);

  const result = useMemo(() => assess(state), [state]);
  const update = useCallback((patch: Partial<SavedState>) => setState((s) => ({ ...s, ...patch })), [setState]);

  /** Applies an edit that loses data, and offers a way back instead of asking first. */
  const withUndo = (message: string, next: SavedState) => {
    setUndo({ id: Date.now(), message, previous: state });
    setState(next);
  };
  const dismissUndo = useCallback(() => setUndo(null), []);

  const removeRow = (row: SubjectRow) =>
    withUndo(`Removed ${row.name || "a subject"}`, { ...state, subjects: state.subjects.filter((r) => r.id !== row.id) });
  const reset = () => withUndo("Form cleared", { ...DEFAULTS, docs: state.docs });
  const loadExample = () =>
    update({ mode: "subjects", subjects: DEFAULT_SUBJECTS.map((row, i) => ({ ...row, marks: EXAMPLE_MARKS[i] })) });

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
        <div className="inputs no-print">
          <MarksheetStep state={state} result={result} update={update} onRemoveRow={removeRow} onReset={reset} />
          <StudyStep state={state} update={update} />
        </div>

        <div className="results">
          {!routes ? (
            <section className="empty">
              <h2>Your routes appear here</h2>
              <p>Enter your marks on the left, or switch to overall percentage if you already know it.</p>
              <button className="add" onClick={loadExample}>Try it with example marks</button>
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
          onAction={() => { setState(undo.previous); setUndo(null); }} />
      )}
    </div>
  );
}
