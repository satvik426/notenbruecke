import { APS_MIN_PERCENT } from "../engine/eligibility";
import { useTween } from "../hooks/useTween";

interface Props {
  percentage: number | null;
  nmin: number;
  grade: number | null;
  raw: number | null;
}

const W = 640;
const PAD = 28;
const TOP = 40;
const BOTTOM = 132;

/**
 * Two aligned scales: Indian percentage (pass mark to 100) on top, German grade (4.0 to 1.0) below.
 * The formula is linear, so a straight vertical line joins them; truncation shows as a small offset.
 */
export function Bridge({ percentage: targetPct, nmin, grade: targetGrade, raw: targetRaw }: Props) {
  // The marker glides with the headline grade; the accessible label always uses the exact values.
  const percentage = useTween(targetPct);
  const grade = useTween(targetGrade);
  const raw = useTween(targetRaw);
  const x = (pct: number) => PAD + ((pct - nmin) / (100 - nmin)) * (W - 2 * PAD);
  const xGrade = (g: number) => PAD + ((4 - g) / 3) * (W - 2 * PAD);
  const pctTicks = [nmin, 40, 50, 60, 70, 80, 90, 100].filter((t, i, a) => t >= nmin && a.indexOf(t) === i);
  const gradeTicks = [4, 3.5, 3, 2.5, 2, 1.5, 1];
  const showAps = APS_MIN_PERCENT > nmin;
  const inRange = percentage !== null && percentage >= nmin;

  return (
    <svg className="bridge" viewBox={`0 0 ${W} 172`} role="img" aria-label={
      targetPct !== null && targetGrade !== null
        ? `${targetPct.toFixed(2)} percent converts to German grade ${targetGrade.toFixed(1)}`
        : "Scale from Indian percentage to German grade"
    }>
      <line x1={PAD} x2={W - PAD} y1={TOP} y2={TOP} className="track" />
      <line x1={PAD} x2={W - PAD} y1={BOTTOM} y2={BOTTOM} className="track" />

      {pctTicks.map((t) => (
        <g key={`p${t}`}>
          <line x1={x(t)} x2={x(t)} y1={TOP - 6} y2={TOP} className="tick" />
          <text x={x(t)} y={TOP - 12} className={`tick-label ${t === nmin || (t % 20 === 0 && t - nmin >= 15) ? "" : "minor"}`} textAnchor="middle">{t}%</text>
        </g>
      ))}
      {gradeTicks.map((g) => (
        <g key={`g${g}`}>
          <line x1={xGrade(g)} x2={xGrade(g)} y1={BOTTOM} y2={BOTTOM + 6} className="tick" />
          <text x={xGrade(g)} y={BOTTOM + 26} className={`tick-label ${Number.isInteger(g) ? "" : "minor"}`} textAnchor="middle">{g.toFixed(1)}</text>
        </g>
      ))}

      {showAps && (
        <g>
          <line x1={x(APS_MIN_PERCENT)} x2={x(APS_MIN_PERCENT)} y1={TOP} y2={BOTTOM} className="aps-line" />
          <text x={x(APS_MIN_PERCENT) - 8} y={TOP + 22} className="aps-label" textAnchor="end">APS minimum</text>
        </g>
      )}

      {inRange && grade !== null && raw !== null && (
        <g className="marker">
          <line x1={x(percentage!)} x2={xGrade(raw)} y1={TOP} y2={BOTTOM} className="link" />
          <circle cx={x(percentage!)} cy={TOP} r={7} className="dot" />
          <circle cx={xGrade(raw)} cy={BOTTOM} r={4} className="dot-raw" />
          <circle cx={xGrade(grade)} cy={BOTTOM} r={7} className="dot" />
        </g>
      )}
    </svg>
  );
}
