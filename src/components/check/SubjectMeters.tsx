import { LT_SUBJECT_MIN, SubjectCheck } from "../../engine/abroad";

/** One bar per subject with the entry-subject minimum marked, for Lithuania's per-subject rule. */
export function SubjectMeters({ checks }: { checks: SubjectCheck[] }) {
  return (
    <ul className="meters" aria-label={`Each subject against the ${LT_SUBJECT_MIN}% minimum`}>
      {checks.map((c, i) => (
        <li key={`${c.name}-${i}`} className={c.ok ? "ok" : "low"}>
          <span className="meter-name">{c.name}</span>
          <span className="meter-track" aria-hidden="true">
            <span className="meter-fill" style={{ transform: `scaleX(${Math.min(c.percentage, 100) / 100})` }} />
            <span className="meter-min" style={{ left: `${LT_SUBJECT_MIN}%` }} />
          </span>
          <span className="meter-value">
            {c.percentage.toFixed(0)}%
            {!c.ok && <small> +{c.marksToGo} {c.marksToGo === 1 ? "mark" : "marks"}</small>}
          </span>
        </li>
      ))}
    </ul>
  );
}
