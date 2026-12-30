import { memo } from "react";
import { CountryId } from "../../engine/countries";
import { Target } from "../../engine/targets";

const GERMAN = {
  title: "What each milestone takes", column: "Milestone", next: "Next milestone",
  done: "You have reached every milestone listed here.", note: "",
};
const IRISH: typeof GERMAN = {
  title: "What Irish universities ask for", column: "University", next: "Next within reach",
  done: "You reach the lowest published minimum at every university listed here.",
  note: "These are the lowest minimums each university publishes. Your course can ask for more.",
};

/** What it takes to reach each German grade milestone, or each Irish university's minimum. */
export const GradeTargets = memo(function GradeTargets({ targets, country }: { targets: Target[]; country: CountryId }) {
  const copy = country === "ie" ? IRISH : GERMAN;
  if (!targets.length) return null;
  const showMarks = targets.some((t) => t.marksToGo !== null);
  const next = targets.find((t) => !t.reached);

  return (
    <section>
      <h2>{copy.title}</h2>
      <p className="hint">
        {next
          ? `${copy.next}: ${next.label}${next.marksToGo !== null ? `, ${next.marksToGo} more ${next.marksToGo === 1 ? "mark" : "marks"} across your subjects` : ""}.`
          : copy.done}
      </p>
      <table className="targets">
        <thead>
          <tr>
            <th scope="col">{copy.column}</th>
            <th scope="col">Needs</th>
            {showMarks && <th scope="col">Marks to go</th>}
          </tr>
        </thead>
        <tbody>
          {targets.map((t) => (
            <tr key={t.id} className={t.reached ? "reached" : t === next ? "next" : undefined}>
              <th scope="row">{t.label}</th>
              <td>{t.percentage.toFixed(2)}%</td>
              {showMarks && <td>{t.reached ? "Reached" : t.marksToGo}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {copy.note && <p className="hint">{copy.note}</p>}
    </section>
  );
});
