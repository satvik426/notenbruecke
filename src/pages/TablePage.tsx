import { useMemo, useState } from "react";
import { bavarian, gradeBands } from "../engine/bavarian";
import { APS_MIN_PERCENT } from "../engine/eligibility";

const PRESETS = [33, 35, 40];
const de = (g: number) => g.toFixed(1).replace(".", ",");

export function TablePage() {
  const [nmin, setNmin] = useState(33);
  const [pct, setPct] = useState("82.6");
  const valid = Number.isFinite(nmin) && nmin >= 1 && nmin <= 95;
  const bands = useMemo(() => (valid ? gradeBands(nmin) : []), [nmin, valid]);

  const p = parseFloat(pct);
  const conv = valid && Number.isFinite(p) && p >= 0 && p <= 100 ? bavarian(p, 100, nmin) : null;

  return (
    <div className="page">
      <header className="masthead">
        <h1>German grade conversion table</h1>
        <p className="lede">
          Every German grade from 1,0 to 4,0 with the Indian percentage range that produces it, under the modified
          Bavarian formula with truncation to one decimal. Choose the pass mark printed on the marksheet.
        </p>
      </header>

      <div className="table-layout">
        <section className="step quick">
          <h2>Convert one percentage</h2>
          <div className="toggle" role="radiogroup" aria-label="Pass mark">
            {PRESETS.map((n) => (
              <button key={n} role="radio" aria-checked={nmin === n} onClick={() => setNmin(n)}>{n}%</button>
            ))}
          </div>
          <div className="field-row">
            <label className="field">
              <span>Pass mark (%)</span>
              <input type="number" min={1} max={95} value={Number.isFinite(nmin) ? nmin : ""} aria-invalid={!valid}
                onChange={(e) => setNmin(parseFloat(e.target.value))} />
            </label>
            <label className="field">
              <span>Percentage</span>
              <input type="number" min={0} max={100} step="0.01" value={pct} onChange={(e) => setPct(e.target.value)} />
            </label>
          </div>
          {!valid && <p className="error">Enter a pass mark between 1 and 95.</p>}

          <div className="quick-result" aria-live="polite">
            {conv === null ? (
              <p className="hint">Enter a percentage from 0 to 100.</p>
            ) : conv.grade === null ? (
              <p className="error">Below the {nmin}% pass mark, so there is no passing German grade.</p>
            ) : (
              <>
                <span className="quick-grade">{de(conv.grade)}</span>
                <p className="hint">Formula gives {conv.raw.toFixed(4)}, recorded as {de(conv.grade)} without rounding.</p>
                {p < APS_MIN_PERCENT && (
                  <p className="warn-text">Below the {APS_MIN_PERCENT}% Class XII minimum that APS applies from Winter Semester 2026/27.</p>
                )}
              </>
            )}
          </div>
        </section>

        <section className="bands-wrap">
          <table className="bands">
            <caption>Pass mark {valid ? nmin : "–"}%, percentages to two decimals</caption>
            <thead>
              <tr><th scope="col">German grade</th><th scope="col">From</th><th scope="col">To</th></tr>
            </thead>
            <tbody>
              {bands.map((b) => {
                const cls = [
                  b.max < APS_MIN_PERCENT ? "below" : "",
                  b.min <= APS_MIN_PERCENT && b.max >= APS_MIN_PERCENT ? "aps-row" : "",
                  conv?.grade === b.grade ? "current" : "",
                ].join(" ").trim();
                return (
                  <tr key={b.grade} className={cls || undefined}>
                    <th scope="row">{de(b.grade)}</th>
                    <td>{b.min.toFixed(2)}%</td>
                    <td>{b.max.toFixed(2)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="hint">
            Greyed rows fall below the {APS_MIN_PERCENT}% APS minimum. The row with a dashed edge contains {APS_MIN_PERCENT}%;
            the highlighted row matches the percentage you entered.
          </p>
        </section>
      </div>
    </div>
  );
}
