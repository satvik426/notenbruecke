import { Target } from "../../engine/targets";

/** What it takes to reach the APS minimum and each grade milestone, for planning an improvement exam. */
export function GradeTargets({ targets }: { targets: Target[] }) {
  if (!targets.length) return null;
  const showMarks = targets.some((t) => t.marksToGo !== null);
  const next = targets.find((t) => !t.reached);

  return (
    <section>
      <h2>What each milestone takes</h2>
      <p className="hint">
        {next
          ? `Next milestone: ${next.label}${next.marksToGo !== null ? `, ${next.marksToGo} more ${next.marksToGo === 1 ? "mark" : "marks"} across your subjects` : ""}.`
          : "You have reached every milestone listed here."}
      </p>
      <table className="targets">
        <thead>
          <tr>
            <th scope="col">Milestone</th>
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
    </section>
  );
}
