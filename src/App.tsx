import { useEffect, useMemo, useState } from "react";
import { Bridge } from "./components/Bridge";
import { AnimatedGrade } from "./components/AnimatedGrade";
import { bavarian, overallPercentage, Subject } from "./engine/bavarian";
import { BOARDS, BoardId, boardById } from "./engine/boards";
import { FIELDS, FieldId, fieldById } from "./engine/fields";
import { APS_MIN_PERCENT, evaluateRoutes, evaluateUniversity, GermanLevel, Profile, Status } from "./engine/eligibility";
import { requiredDocuments } from "./engine/documents";
import { UNIVERSITIES } from "./engine/universities";
import { encodeState, takeSharedState } from "./share";
import { nextSteps } from "./engine/nextSteps";

interface SavedState {
  board: BoardId;
  nmin: number;
  mode: "subjects" | "overall";
  subjects: Subject[];
  overall: string;
  field: FieldId;
  jeeAdvanced: boolean;
  oneYearDone: boolean;
  oneYearField: FieldId;
  german: GermanLevel;
  docs: string[];
}

const STORAGE_KEY = "notenbruecke:v1";
const DEFAULT_SUBJECTS = ["English", "Mathematics", "Physics", "Chemistry", "Computer Science"].map((name) => ({ name, marks: NaN, max: 100 }));
const DEFAULTS: SavedState = {
  board: "nios", nmin: 33, mode: "subjects", subjects: DEFAULT_SUBJECTS, overall: "",
  field: "tech", jeeAdvanced: false, oneYearDone: false, oneYearField: "tech", german: "none", docs: [],
};

function load(): SavedState {
  const shared = takeSharedState();
  if (shared && BOARDS.some((b) => b.id === shared.board) && Array.isArray(shared.subjects)) {
    return { ...DEFAULTS, ...(shared as Partial<SavedState>), docs: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw, (_k, v) => (v === null ? NaN : v));
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

const STATUS_TEXT: Record<Status, string> = { yes: "Open to you", confirm: "Open, with a condition", no: "Not open yet" };
const LEVELS: GermanLevel[] = ["none", "A1", "A2", "B1", "B2", "C1"];

export default function App() {
  const [s, setS] = useState<SavedState>(load);
  const [uniFilter, setUniFilter] = useState<"all" | "uni" | "haw">("all");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  function copyLink() {
    const url = `${window.location.origin}${window.location.pathname}?r=${encodeState({ ...s, docs: [] })}#/`;
    navigator.clipboard?.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    }).catch(() => {});
  }
  const set = <K extends keyof SavedState>(k: K, v: SavedState[K]) => setS((prev) => ({ ...prev, [k]: v }));

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* storage unavailable: keep working in memory */ }
  }, [s]);

  const percentage = useMemo(() => {
    if (s.mode === "overall") {
      const v = parseFloat(s.overall);
      return Number.isFinite(v) && v >= 0 && v <= 100 ? v : null;
    }
    return overallPercentage(s.subjects.filter((x) => Number.isFinite(x.marks)));
  }, [s.mode, s.overall, s.subjects]);

  const marksNeeded = useMemo(() => {
    if (s.mode !== "subjects") return null;
    const valid = s.subjects.filter((x) => Number.isFinite(x.marks) && x.max > 0 && x.marks >= 0 && x.marks <= x.max);
    if (!valid.length) return null;
    const max = valid.reduce((a, x) => a + x.max, 0);
    const got = valid.reduce((a, x) => a + x.marks, 0);
    return Math.max(0, (APS_MIN_PERCENT / 100) * max - got);
  }, [s.mode, s.subjects]);

  const nminValid = s.nmin > 0 && s.nmin < 100;
  const conv = percentage !== null && nminValid ? bavarian(percentage, 100, s.nmin) : null;

  const profile: Profile | null = percentage === null ? null : {
    percentage, field: s.field, jeeAdvanced: s.jeeAdvanced, oneYearDone: s.oneYearDone, oneYearField: s.oneYearField, german: s.german,
  };
  const routes = profile ? evaluateRoutes(profile) : null;
  const verdicts = profile && routes
    ? UNIVERSITIES.filter((u) => uniFilter === "all" || u.type === uniFilter)
        .map((u) => evaluateUniversity(u, profile, routes))
        .sort((a, b) => ({ yes: 0, confirm: 1, no: 2 }[a.status] - { yes: 0, confirm: 1, no: 2 }[b.status]))
    : [];
  const docs = routes ? requiredDocuments(s.board, routes) : [];
  const docsDone = docs.filter((d) => s.docs.includes(d.id)).length;
  const steps = profile && routes ? nextSteps(profile, routes, marksNeeded) : [];

  function loadExample() {
    const sample = [78, 88, 81, 74, 92];
    setS((p) => ({ ...p, mode: "subjects", subjects: DEFAULT_SUBJECTS.map((x, i) => ({ ...x, marks: sample[i] })) }));
  }

  const board = boardById(s.board);
  const bestRoute = routes?.find((r) => r.status === "yes") ?? routes?.find((r) => r.status === "confirm");
  const sop = conv && conv.grade !== null && percentage !== null
    ? `I completed my senior secondary education through ${board.name.replace(/ \(.+\)/, "")} with an overall score of ${percentage.toFixed(2)}%, ` +
      `which converts to a German grade of ${conv.grade.toFixed(1)} under the modified Bavarian formula. ` +
      (bestRoute
        ? `Under the current APS criteria my route to a Bachelor's in ${fieldById(s.field).name.toLowerCase()} is ${bestRoute.title.charAt(0).toLowerCase() + bestRoute.title.slice(1)}, and I have planned my preparation around it.`
        : `I am working towards the ${APS_MIN_PERCENT}% Class XII minimum that German admission now requires.`)
    : "";

  function updateSubject(i: number, patch: Partial<Subject>) {
    set("subjects", s.subjects.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  }

  return (
    <div className="page">
      <header className="masthead">
        <h1>Class XII marks to German grade, and the route to a Bachelor's in Germany</h1>
        <p className="lede">
          For students, parents, teachers and counsellors. Enter a NIOS, CBSE, ISC or state board marksheet to get the
          German grade, the entry routes open under the 2026 APS rules, the documents to collect and a verdict for{" "}
          {UNIVERSITIES.length} universities. Nothing you enter leaves your browser.
        </p>
      </header>

      <section className="hero-result" aria-live="polite">
        <div className="grade-block">
          <span className="grade-label">German grade</span>
          <AnimatedGrade value={conv?.grade ?? null} />
          <span className="grade-sub">
            {percentage === null ? "Waiting for your marks"
              : !conv?.passed ? `Below the ${s.nmin}% pass mark`
              : `from ${percentage.toFixed(2)}%, formula gives ${conv.raw.toFixed(3)}, cut to one decimal`}
          </span>
        </div>
        <Bridge percentage={percentage} nmin={nminValid ? s.nmin : 33} grade={conv?.grade ?? null} raw={conv?.raw ?? null} />
        {percentage !== null && (
          <p className={`aps-callout ${percentage >= APS_MIN_PERCENT ? "ok" : "short"}`}>
            {percentage >= APS_MIN_PERCENT
              ? `You clear the ${APS_MIN_PERCENT}% Class XII minimum that applies from Winter Semester 2026/27.`
              : `You are ${(APS_MIN_PERCENT - percentage).toFixed(2)} points short of the ${APS_MIN_PERCENT}% Class XII minimum that applies from Winter Semester 2026/27.`}
          </p>
        )}
      </section>

      <div className="columns">
        <div className="inputs no-print">
          <section className="step">
            <h2><span className="step-no">1</span> Your marksheet</h2>
            <label className="field">
              <span>Board</span>
              <select value={s.board} onChange={(e) => {
                const b = boardById(e.target.value as BoardId);
                setS((p) => ({ ...p, board: b.id, nmin: b.nmin }));
              }}>
                {BOARDS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <p className="hint">{board.note}</p>
            <label className="field narrow">
              <span>Pass mark (%)</span>
              <input type="number" min={1} max={99} value={s.nmin} onChange={(e) => set("nmin", parseFloat(e.target.value))} aria-invalid={!nminValid} />
            </label>
            {!nminValid && <p className="error">Enter a pass mark between 1 and 99.</p>}

            <div className="toggle" role="radiogroup" aria-label="How to enter marks">
              <button role="radio" aria-checked={s.mode === "subjects"} onClick={() => set("mode", "subjects")}>Subject by subject</button>
              <button role="radio" aria-checked={s.mode === "overall"} onClick={() => set("mode", "overall")}>I know my overall %</button>
            </div>

            {s.mode === "subjects" ? (
              <table className="marks">
                <thead><tr><th scope="col">Subject</th><th scope="col">Marks</th><th scope="col">Out of</th><th><span className="sr-only">Remove</span></th></tr></thead>
                <tbody>
                  {s.subjects.map((sub, i) => {
                    const bad = Number.isFinite(sub.marks) && (sub.marks < 0 || sub.marks > sub.max);
                    return (
                      <tr key={i}>
                        <td><input aria-label={`Subject ${i + 1} name`} value={sub.name} onChange={(e) => updateSubject(i, { name: e.target.value })} /></td>
                        <td><input aria-label={`${sub.name || "Subject"} marks`} type="number" min={0} inputMode="decimal"
                          value={Number.isFinite(sub.marks) ? sub.marks : ""} aria-invalid={bad}
                          onChange={(e) => updateSubject(i, { marks: e.target.value === "" ? NaN : parseFloat(e.target.value) })} /></td>
                        <td><input aria-label={`${sub.name || "Subject"} maximum`} type="number" min={1} value={sub.max}
                          onChange={(e) => updateSubject(i, { max: parseFloat(e.target.value) || 0 })} /></td>
                        <td><button className="remove" aria-label={`Remove ${sub.name || "subject"}`} onClick={() => set("subjects", s.subjects.filter((_, j) => j !== i))}>×</button></td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot><tr><td colSpan={4}>
                  <button className="add" onClick={() => set("subjects", [...s.subjects, { name: "", marks: NaN, max: 100 }])}>Add a subject</button>
                </td></tr></tfoot>
              </table>
            ) : (
              <label className="field narrow">
                <span>Overall percentage</span>
                <input type="number" min={0} max={100} step="0.01" value={s.overall} onChange={(e) => set("overall", e.target.value)} />
              </label>
            )}
            {s.subjects.some((x) => Number.isFinite(x.marks) && x.marks > x.max) && s.mode === "subjects" && (
              <p className="error">A subject has more marks than its maximum. Those rows are left out until fixed.</p>
            )}
          </section>

          <section className="step">
            <h2><span className="step-no">2</span> What you want to study</h2>
            <label className="field">
              <span>Subject area</span>
              <select value={s.field} onChange={(e) => set("field", e.target.value as FieldId)}>
                {FIELDS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
            <p className="hint">For example: {fieldById(s.field).examples}.</p>
            <label className="field narrow">
              <span>German level</span>
              <select value={s.german} onChange={(e) => set("german", e.target.value as GermanLevel)}>
                {LEVELS.map((l) => <option key={l} value={l}>{l === "none" ? "None yet" : l}</option>)}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.jeeAdvanced} onChange={(e) => set("jeeAdvanced", e.target.checked)} />
              I passed JEE Advanced
            </label>
            <label className="check">
              <input type="checkbox" checked={s.oneYearDone} onChange={(e) => set("oneYearDone", e.target.checked)} />
              I finished two semesters of a Bachelor's in India
            </label>
            {s.oneYearDone && (
              <label className="field">
                <span>Field of that Bachelor's</span>
                <select value={s.oneYearField} onChange={(e) => set("oneYearField", e.target.value as FieldId)}>
                  {FIELDS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </label>
            )}
          </section>
        </div>

        <div className="results">
          {!routes ? (
            <section className="empty">
              <h2>Your routes appear here</h2>
              <p>Enter your marks on the left, or switch to overall percentage if you already know it.</p>
              <button className="add" onClick={loadExample}>Try it with example marks</button>
            </section>
          ) : (
            <>
              {steps.length > 0 && (
                <section className="plan">
                  <div className="section-head">
                    <h2>Your next steps</h2>
                    <div className="actions no-print">
                      <button className="ghost" onClick={copyLink}>{linkCopied ? "Link copied" : "Copy link to this result"}</button>
                      <button className="ghost" onClick={() => window.print()}>Print summary</button>
                    </div>
                  </div>
                  <ol className="steps">
                    {steps.map((st) => (
                      <li key={st.title}>
                        <h3>{st.title}</h3>
                        <p>{st.detail}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <section>
                <h2>Routes into a German Bachelor's</h2>
                <ul className="routes">
                  {routes.map((r) => (
                    <li key={r.id} className={`route status-${r.status}`}>
                      <div className="route-head">
                        <h3>{r.title}</h3>
                        <span className="stamp">{STATUS_TEXT[r.status]}</span>
                      </div>
                      {r.reasons.map((t, i) => <p key={i}>{t}</p>)}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <div className="section-head">
                  <h2>University by university</h2>
                  <div className="toggle small no-print" role="radiogroup" aria-label="Filter institutions">
                    {(["all", "uni", "haw"] as const).map((f) => (
                      <button key={f} role="radio" aria-checked={uniFilter === f} onClick={() => setUniFilter(f)}>
                        {f === "all" ? "All" : f === "uni" ? "Universities" : "Applied sciences"}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="tally">
                  {(["yes", "confirm", "no"] as const).map((st) => {
                    const n = verdicts.filter((v) => v.status === st).length;
                    return n ? <span key={st} className={`tally-item status-${st}`}><span className="pip" aria-hidden="true" />{n} {STATUS_TEXT[st].toLowerCase()}</span> : null;
                  })}
                </p>
                {routes.find((r) => r.id === "studienkolleg")!.status !== "no" && (
                  <p className="hint">
                    A Studienkolleg route means: pass its entrance test, study there for about two semesters,
                    then sit the Feststellungsprüfung. That exam is what lets you apply to the university.
                  </p>
                )}
                <ul className="unis">
                  {verdicts.map((v) => (
                    <li key={v.uni.id} className={`status-${v.status}`}>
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

              <section>
                <h2>Documents to collect <span className="count">{docsDone} of {docs.length}</span></h2>
                <div className="progress" role="progressbar" aria-label="Documents collected" aria-valuemin={0} aria-valuemax={docs.length} aria-valuenow={docsDone}>
                  <span style={{ width: `${docs.length ? (docsDone / docs.length) * 100 : 0}%` }} />
                </div>
                {(["APS", "Studienkolleg / university"] as const).map((stage) => (
                  <div key={stage} className="doc-group">
                    <h3>{stage === "APS" ? "For APS India" : "For your Studienkolleg or university"}</h3>
                    <ul className="docs">
                      {docs.filter((d) => d.stage === stage).map((d) => (
                        <li key={d.id}>
                          <label className="check">
                            <input type="checkbox" checked={s.docs.includes(d.id)} onChange={(e) =>
                              set("docs", e.target.checked ? [...s.docs, d.id] : s.docs.filter((x) => x !== d.id))} />
                            <span>{d.label}{d.hint && <small>{d.hint}</small>}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="hint">Send A4 colour copies to APS India, never originals. Compare with the current checklist on aps-india.de before posting.</p>
              </section>

              {sop && (
                <section>
                  <h2>A starting line for your SOP</h2>
                  <blockquote className="sop">{sop}</blockquote>
                  <button className="copy no-print" onClick={() => {
                    navigator.clipboard?.writeText(sop).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {});
                  }}>{copied ? "Copied" : "Copy paragraph"}</button>
                </section>
              )}
            </>
          )}
        </div>
      </div>

    </div>
  );
}
