import { Route } from "../../engine/eligibility";
import { StatusStamp } from "./StatusStamp";

export function RouteList({ routes }: { routes: Route[] }) {
  return (
    <section>
      <h2>Routes into a German Bachelor's</h2>
      <ul className="routes">
        {routes.map((r) => (
          <li key={r.id} className={`route status-${r.status}`}>
            <div className="route-head">
              <h3>{r.title}</h3>
              <StatusStamp status={r.status} />
            </div>
            {r.reasons.map((t) => <p key={t}>{t}</p>)}
          </li>
        ))}
      </ul>
    </section>
  );
}
