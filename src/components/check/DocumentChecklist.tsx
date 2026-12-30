import { CountryId } from "../../engine/countries";
import { DocItem } from "../../engine/documents";

const STAGES: { id: DocItem["stage"]; title: string }[] = [
  { id: "APS", title: "For APS India" },
  { id: "Studienkolleg / university", title: "For your Studienkolleg or university" },
  { id: "Recognition", title: "Certificates and recognition" },
  { id: "Application", title: "For your application" },
];

const CLOSING: Record<CountryId, { done: string; hint: string }> = {
  de: {
    done: "Everything on the list is ready. Check it once more against aps-india.de before posting.",
    hint: "Send A4 colour copies to APS India, never originals. Compare with the current checklist on aps-india.de before posting.",
  },
  lt: {
    done: "Everything on the list is ready. Compare it with your university's admission page before you apply.",
    hint: "Universities ask for scans when you apply and the originals later. Each one lists its own extras, such as a motivation letter.",
  },
  ie: {
    done: "Everything on the list is ready. Compare it with each university's international page before you apply.",
    hint: "You upload scans with each university's own form. Bring the originals when you travel.",
  },
  fr: {
    done: "Everything on the list is ready. Compare it with your Études en France file before you submit.",
    hint: "You upload scans to Études en France and show the originals at the interview.",
  },
  nl: {
    done: "Everything on the list is ready. Compare it with your university's admission page before you apply.",
    hint: "You upload scans after registering in Studielink. Documents in English need no translation.",
  },
  pl: {
    done: "Everything on the list is ready. Compare it with your university's list for foreign applicants.",
    hint: "Get the apostille first, then the NAWA statement, then any translation. Universities check the originals after you arrive.",
  },
  at: {
    done: "Everything on the list is ready. Compare it with your university's admission page before you apply.",
    hint: "Get the apostille first, then any translation. TU Graz wants certified copies by post as well as the upload.",
  },
  hu: {
    done: "Everything on the list is ready. Compare it with the programme's page before you submit.",
    hint: "You upload scans with each university's form or the scholarship portal. Bring the originals when you travel.",
  },
  se: {
    done: "Everything on the list is ready. Upload it to your account at Universityadmissions.se before the document deadline.",
    hint: "Scan the stamped originals. Name and birth date must be the same on every document.",
  },
  fi: {
    done: "Everything on the list is ready. Attach it to your Studyinfo application before the document deadline.",
    hint: "You attach scans in Studyinfo and show the originals after you are admitted.",
  },
  it: {
    done: "Everything on the list is ready. Compare it with your university's page and your consulate's checklist.",
    hint: "The Italian consulate for your state publishes the exact attestation rules. Check its current checklist before you submit.",
  },
};

interface Props {
  country: CountryId;
  docs: DocItem[];
  done: string[];
  onChange: (done: string[]) => void;
}

export function DocumentChecklist({ country, docs, done, onChange }: Props) {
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
      {complete && <p className="done-note">{CLOSING[country].done}</p>}
      {STAGES.filter((stage) => docs.some((d) => d.stage === stage.id)).map((stage) => (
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
      <p className="hint">{CLOSING[country].hint}</p>
    </section>
  );
}
