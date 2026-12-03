import { DocItem } from "../../engine/documents";

const STAGES: { id: DocItem["stage"]; title: string }[] = [
  { id: "APS", title: "For APS India" },
  { id: "Studienkolleg / university", title: "For your Studienkolleg or university" },
];

interface Props {
  docs: DocItem[];
  done: string[];
  onChange: (done: string[]) => void;
}

export function DocumentChecklist({ docs, done, onChange }: Props) {
  const count = docs.filter((d) => done.includes(d.id)).length;
  const complete = docs.length > 0 && count === docs.length;

  return (
    <section>
      <h2>
        Documents to collect <span className="count">{count} of {docs.length}</span>
      </h2>
      <div className={`progress${complete ? " is-complete" : ""}`} role="progressbar" aria-label="Documents collected"
        aria-valuemin={0} aria-valuemax={docs.length} aria-valuenow={count}>
        <span style={{ transform: `scaleX(${docs.length ? count / docs.length : 0})` }} />
      </div>
      {complete && <p className="done-note">Everything on the list is ready. Check it once more against aps-india.de before posting.</p>}
      {STAGES.map((stage) => (
        <div key={stage.id} className="doc-group">
          <h3>{stage.title}</h3>
          <ul className="docs">
            {docs.filter((d) => d.stage === stage.id).map((d) => (
              <li key={d.id}>
                <label className="check">
                  <input type="checkbox" checked={done.includes(d.id)}
                    onChange={(e) => onChange(e.target.checked ? [...done, d.id] : done.filter((x) => x !== d.id))} />
                  <span>{d.label}{d.hint && <small>{d.hint}</small>}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="hint">Send A4 colour copies to APS India, never originals. Compare with the current checklist on aps-india.de before posting.</p>
    </section>
  );
}
