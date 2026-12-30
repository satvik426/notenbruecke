import { KeyboardEvent, useRef } from "react";
import { Assessment, isValidRow } from "../../engine/assess";
import { BOARDS, boardById } from "../../engine/boards";
import { useFlip } from "../../hooks/useFlip";
import { newRowId, SavedState, SubjectRow } from "../../savedState";
import { ChoiceList } from "../ChoiceList";
import { NumberInput } from "../NumberInput";
import { PillToggle } from "../PillToggle";

const MAX_ROWS = 15;

interface Props {
  state: SavedState;
  result: Assessment;
  update: (patch: Partial<SavedState>) => void;
  onRemoveRow: (row: SubjectRow) => void;
  onReset: () => void;
}

export function MarksheetStep({ state, result, update, onRemoveRow, onReset }: Props) {
  const body = useRef<HTMLTableSectionElement>(null);
  useFlip(body, [state.subjects.map((r) => r.id).join()]);

  const board = boardById(state.board);
  // The pass mark only feeds the German formula; elsewhere universities read the percentages as they are.
  const germany = state.country === "de";
  const setRow = (id: string, patch: Partial<SubjectRow>) =>
    update({ subjects: state.subjects.map((r) => (r.id === id ? { ...r, ...patch } : r)) });

  return (
    <section className="step">
      <div className="step-head">
        <h2><span className="step-no">1</span> Your marksheet</h2>
        <button className="ghost small" onClick={onReset}>Start over</button>
      </div>

      <ChoiceList
        legend="Board"
        layout="grid"
        value={state.board}
        onChange={(id) => update({ board: id, nmin: boardById(id).nmin })}
        options={BOARDS.map((b) => ({ value: b.id, label: b.short }))}
      />
      {germany && (
        <>
          <p className="hint">{board.note}</p>
          <label className="field inline">
            <span>Pass mark on your marksheet (%)</span>
            <NumberInput min={1} max={99} value={state.nmin} aria-invalid={!result.nminValid}
              onValueChange={(nmin) => update({ nmin })} />
          </label>
          {!result.nminValid && <p className="error" role="alert">Enter a pass mark between 1 and 99.</p>}
        </>
      )}

      <PillToggle label="How to enter marks" value={state.mode} onChange={(mode) => update({ mode })}
        options={[{ value: "subjects", label: "By subject" }, { value: "overall", label: "Overall %" }]} />

      {state.mode === "subjects" ? (
        <table className="marks">
          <thead>
            <tr>
              <th scope="col">Subject</th><th scope="col">Marks</th><th scope="col">Out of</th>
              <th><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody ref={body}>
            {state.subjects.map((row, i) => {
              const label = row.name || `Subject ${i + 1}`;
              const bad = Number.isFinite(row.marks) && !isValidRow(row);
              return (
                <tr key={row.id} data-flip-key={row.id}>
                  <td><input aria-label={`Subject ${i + 1} name`} value={row.name} maxLength={60}
                    onChange={(e) => setRow(row.id, { name: e.target.value })} /></td>
                  <td><NumberInput aria-label={`${label} marks`} min={0} value={row.marks} aria-invalid={bad}
                    enterKeyHint={i < state.subjects.length - 1 ? "next" : "done"} data-marks onKeyDown={nextOnEnter}
                    onValueChange={(marks) => setRow(row.id, { marks })} /></td>
                  <td><NumberInput aria-label={`${label} maximum`} min={1} value={row.max} aria-invalid={bad && !(row.max > 0)}
                    onValueChange={(max) => setRow(row.id, { max })} /></td>
                  <td><button className="remove" aria-label={`Remove ${label}`} onClick={() => onRemoveRow(row)}>×</button></td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr><td colSpan={4}>
              <button className="add" disabled={state.subjects.length >= MAX_ROWS}
                onClick={() => update({ subjects: [...state.subjects, { id: newRowId(), name: "", marks: NaN, max: 100 }] })}>
                Add a subject
              </button>
            </td></tr>
            {result.totals && (
              <tr className="total">
                <th scope="row">Total{result.percentage !== null && <span className="total-share">{result.percentage.toFixed(2)}%</span>}</th>
                <td>{fmt(result.totals.got)}</td>
                <td>{fmt(result.totals.max)}</td>
                <td />
              </tr>
            )}
          </tfoot>
        </table>
      ) : (
        <label className="field inline">
          <span>Overall percentage</span>
          <input type="number" inputMode="decimal" min={0} max={100} step="0.01" value={state.overall}
            aria-invalid={result.overallOutOfRange} onChange={(e) => update({ overall: e.target.value })} />
        </label>
      )}

      {state.mode === "subjects" && result.invalidRows > 0 && (
        <p className="error" role="alert">
          {result.invalidRows === 1 ? "One row is" : `${result.invalidRows} rows are`} left out: marks must be between 0 and the maximum.
        </p>
      )}
      {state.mode === "overall" && result.overallOutOfRange && (
        <p className="error" role="alert">Enter a percentage from 0 to 100.</p>
      )}
    </section>
  );
}

/** Enter goes to the next subject's marks, so a whole marksheet can be typed without the mouse. */
function nextOnEnter(event: KeyboardEvent<HTMLInputElement>) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  const fields = [...event.currentTarget.closest("table")!.querySelectorAll<HTMLInputElement>("input[data-marks]")];
  const next = fields[fields.indexOf(event.currentTarget) + 1];
  if (next) { next.focus(); next.select(); } else event.currentTarget.blur();
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
