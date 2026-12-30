import { useEffect, useRef, useState } from "react";
import { Logo } from "../components/Logo";
import { useClipboard } from "../hooks/useClipboard";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { partnerById, withPreview } from "../partners";

const CONTACT = "satwiks409@gmail.com";
const DEMO = partnerById("demo")!;
const SNIPPET = `<script src="https://notenbruecke.satwiks409.workers.dev/embed.js" data-partner="your-id" async></script>`;
const COPY_LABEL = { idle: "Copy", copied: "Copied", failed: "Copy failed" } as const;

/** A made-up student, in the same fields the lead form sends. */
const SAMPLE: [string, string][] = [
  ["Name", "Example Student"],
  ["Email", "student@example.com"],
  ["Country", "Germany"],
  ["Subject area", "Engineering, CS, maths, sciences"],
  ["Board", "CBSE (AISSCE)"],
  ["Class XII", "82.60%"],
  ["German grade", "1,7"],
  ["Route to confirm", "Studienkolleg, then Feststellungsprüfung"],
];

const PLANS = [
  { name: "One website", price: "$30", points: ["Your name, logo and colour", "All eleven countries, or only the ones you cover", "Enquiries to one sheet or CRM"] },
  { name: "Up to five websites or offices", price: "$100", points: ["Everything in the first plan", "A separate look for each site", "Each office gets its own enquiries"] },
];

const FAQ: [string, string][] = [
  ["Where do the enquiries go?", "Straight to an address you choose: a Google Sheet, Zapier, Make, n8n or a CRM that accepts webhooks. Notenbrücke keeps no copy."],
  ["We already have a grade calculator.", "The grade is one line of the result. The check also reads the 70% APS rule, the entry routes, 26 German universities and the document list. It also covers the entry rules, steps and documents for ten more: Ireland, France, the Netherlands, Italy, Austria, Poland, Hungary, Sweden, Finland and Lithuania."],
  ["What happens when a rule changes?", "The rules live in one place, so an update reaches every agency's website at once. Each result shows the date the rules were last checked."],
  ["Does it promise students admission?", "No. Every result says that it is guidance and that the university decides."],
];

export function AgenciesPage() {
  const initial = useRef(withPreview(DEMO, new URLSearchParams(window.location.search))).current;
  const [name, setName] = useState(initial.name === DEMO.name ? "" : initial.name);
  const [color, setColor] = useState(initial.accent);
  const [gate, setGate] = useState(initial.gate);
  const settled = useDebouncedValue(JSON.stringify([name, color, gate]));
  const { status, copy } = useClipboard();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1100);

  const [n, c, g] = JSON.parse(settled || JSON.stringify([name, color, gate])) as [string, string, boolean];
  const src = `/embed/demo?${new URLSearchParams({ name: n, color: c.slice(1), ...(g ? { gate: "1" } : {}) })}`;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const el = frame.current!;
      if (event.data?.type === "notenbruecke:height") setHeight(Math.ceil(event.data.height));
      if (event.data?.type === "notenbruecke:scroll") {
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + event.data.top - 90, behavior: "smooth" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const who = name.trim();
  const mail = `mailto:${CONTACT}?subject=${encodeURIComponent(`Notenbrücke trial${who ? ` for ${who}` : ""}`)}&body=${encodeURIComponent(
    `Agency: ${who}\nWebsite where it should appear: \nCountries: Germany / Ireland / France / Netherlands / Italy / Austria / Poland / Hungary / Sweden / Finland / Lithuania\nBrand colour: ${color}\nWhere enquiries should go (Google Sheet, Zapier, CRM): \nPrivacy policy link: \n`)}`;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand glass" href="/"><Logo /><span className="brand-name">Notenbrücke</span></a>
          <a className="glass agency-cta" href={mail}>Start a trial</a>
        </div>
      </header>
      <main className="page">
        <header className="masthead">
          <h1>{who ? <>An eligibility check for <em>{who}</em></> : <>An eligibility check on <em>your</em> website</>}</h1>
          <p className="lede">
            Students enter their Class XII marks on your site and see their routes into Germany and ten other European countries.
            When they ask for help, you get their contact details with the marks already worked out.
          </p>
        </header>

        <section className="preview" aria-labelledby="preview-title">
          <div className="preview-bar">
            <h2 id="preview-title">See it as your own</h2>
            <label className="field"><span>Agency name</span>
              <input value={name} maxLength={40} placeholder={DEMO.name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="field color"><span>Colour</span>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
            <label className="check">
              <input type="checkbox" checked={gate} onChange={(e) => setGate(e.target.checked)} />
              <span>Ask for contact details before the full plan</span>
            </label>
          </div>
          <iframe ref={frame} src={src} title="Preview of the check on your website" style={{ height }} />
        </section>

        <section className="split">
          <div>
            <h2>What reaches you</h2>
            <p className="body">One row for each student who agrees to be contacted. The marks are worked out again on the server, so the grade you read is the one the rules give.</p>
          </div>
          <dl className="sample">
            {SAMPLE.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </section>

        <section className="split">
          <div>
            <h2>One line to install</h2>
            <p className="body">Paste it where the check should appear. It works anywhere you can add HTML, including WordPress, and it only runs on the websites you name.</p>
          </div>
          <div className="snippet">
            <code>{SNIPPET}</code>
            <button className="add" onClick={() => copy(SNIPPET)} aria-live="polite">{COPY_LABEL[status]}</button>
          </div>
        </section>

        <section>
          <h2>Price</h2>
          <p className="body">The first 30 days are free. After that you pay monthly and can stop at any time.</p>
          <div className="plans">
            {PLANS.map((p) => (
              <article key={p.name} className="step">
                <h3>{p.name}</h3>
                <p className="price">{p.price}<span> a month</span></p>
                <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
          <a className="primary as-link" href={mail}>Start a trial</a>
        </section>

        <section className="faq">
          <h2>Questions agencies ask</h2>
          {FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p className="body">{a}</p></div>)}
        </section>
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <p>Made by Satvik Singh. Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. <a href="/#/method">Method and sources</a></p>
        </div>
      </footer>
    </>
  );
}
