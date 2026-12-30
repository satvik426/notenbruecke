import { CSSProperties } from "react";
import { APS_MIN_PERCENT } from "../engine/eligibility";

interface Props {
  percentage: number | null;
  nmin: number;
  grade: number | null;
  raw: number | null;
}

const GRADES = [4, 3.5, 3, 2.5, 2, 1.5, 1];
const at = (x: number): CSSProperties => ({ left: `${x}%` });
/** The marker layers are as wide as the scale, so moving one by x% moves it by x% of the scale. */
const move = (x: number): CSSProperties => ({ transform: `translateX(${x}%)` });

/**
 * Two aligned scales: Indian percentage (pass mark to 100) on top, German grade (4.0 to 1.0) below.
 * The formula is linear, so a straight vertical line joins them; truncation shows as a small offset.
 * Only transforms change when the marks do, so the browser moves the marker without a new layout.
 */
export function Bridge({ percentage, nmin, grade, raw }: Props) {
  const x = (pct: number) => ((pct - nmin) / (100 - nmin)) * 100;
  const xGrade = (g: number) => ((4 - g) / 3) * 100;
  // Round tens that would collide with the pass mark's own label are left out.
  const ticks = [nmin, ...[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].filter((t) => x(t) > 6)];
  // The label keeps to the side the marker is not on.
  const apsSide = percentage !== null && percentage < APS_MIN_PERCENT ? "aps" : "aps aps-left";
  const ready = percentage !== null && percentage >= nmin && grade !== null && raw !== null;

  return (
    <div className="bridge" role="img" aria-label={
      percentage !== null && grade !== null
        ? `${percentage.toFixed(2)} percent converts to German grade ${grade.toFixed(1)}`
        : "Scale from Indian percentage to German grade"
    }>
      <div className="scale scale-top">
        {ticks.map((t) => (
          <span key={t} className={t === nmin || (t % 20 === 0 && x(t) > 14) ? "tick" : "tick minor"} style={at(x(t))}>{t}%</span>
        ))}
      </div>
      <div className="span">
        {APS_MIN_PERCENT > nmin && <span className={apsSide} style={at(x(APS_MIN_PERCENT))}><b>APS minimum</b></span>}
        {ready && (
          <>
            <span className="marker" style={move(x(percentage))}><i className="link" /><i className="dot top" /><i className="dot-raw" /></span>
            <span className="marker" style={move(xGrade(grade))}><i className="dot bottom" /></span>
          </>
        )}
      </div>
      <div className="scale scale-bottom">
        {GRADES.map((g) => (
          <span key={g} className={Number.isInteger(g) ? "tick" : "tick minor"} style={at(xGrade(g))}>{g.toFixed(1).replace(".", ",")}</span>
        ))}
      </div>
    </div>
  );
}
