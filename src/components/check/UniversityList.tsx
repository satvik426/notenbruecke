import { useDeferredValue, useMemo, useRef, useState } from "react";
import { UniVerdict } from "../../engine/eligibility";
import { useFlip } from "../../hooks/useFlip";
import { STATUS_TEXT } from "./StatusStamp";

type Kind = "all" | "uni" | "haw";
const KIND_LABEL: Record<Kind, string> = { all: "All", uni: "Universities", haw: "Applied sciences" };

/** Lowercase without accents, so "munchen" finds München and "tu" finds TU Berlin. */
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

interface Props {
  verdicts: UniVerdict[];
  showStudienkollegNote: boolean;
}

export function UniversityList({ verdicts, showStudienkollegNote }: Props) {
  const [kind, setKind] = useState<Kind>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const shown = useMemo(() => {
    const q = fold(deferredQuery.trim());
    return verdicts.filter(
      (v) => (kind === "all" || v.uni.type === kind) && (!q || fold(`${v.uni.name} ${v.uni.city} ${v.route}`).includes(q)),
    );
  }, [verdicts, kind, deferredQuery]);

  const list = useRef<HTMLUListElement>(null);
  useFlip(list, [shown.map((v) => `${v.uni.id}:${v.status}`).join()]);

  return (
    <section>
      <div className="section-head">
        <h2>University by university</h2>
        <div className="toggle small no-print" role="radiogroup" aria-label="Filter institutions">
          {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
            <button key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>
          ))}
        </div>
      </div>

      <label className="search no-print">
        <span className="sr-only">Search universities by name or city</span>
        <input type="search" placeholder="Search by name or city" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>

      <p className="tally" aria-live="polite">
        {shown.length === 0 ? (
          <span>No university matches “{deferredQuery.trim()}”.</span>
        ) : (
          (["yes", "confirm", "no"] as const).map((st) => {
            const n = shown.filter((v) => v.status === st).length;
            return n ? (
              <span key={st} className={`tally-item status-${st}`}>
                <span className="pip" aria-hidden="true" />{n} {STATUS_TEXT[st].toLowerCase()}
              </span>
            ) : null;
          })
        )}
      </p>

      {showStudienkollegNote && (
        <p className="hint">
          A Studienkolleg route means: pass its entrance test, study there for about two semesters,
          then sit the Feststellungsprüfung. That exam is what lets you apply to the university.
        </p>
      )}

      <ul className="unis" ref={list}>
        {shown.map((v) => (
          <li key={v.uni.id} data-flip-key={v.uni.id} className={`status-${v.status}`}>
            <span className="pip" aria-hidden="true" />
            <div className="uni-body">
              <div className="uni-line">
                <a href={v.uni.url} target="_blank" rel="noreferrer">{v.uni.name}</a>
                <span className="uni-meta">{v.uni.city}</span>
              </div>
              <p className="uni-route">{v.route}</p>
              {v.detail && <p className="uni-detail">{v.detail}</p>}
            </div>
            <span className="sr-only">{STATUS_TEXT[v.status]}</span>
          </li>
        ))}
      </ul>
      <p className="hint">The grade cut-off (NC) differs by programme and semester. Check each programme page once you know your route.</p>
    </section>
  );
}
