import { FormEvent, useRef, useState } from "react";
import { consentText, LeadField, LeadRequest } from "../lead";
import { Partner } from "../partners";
import { SavedState } from "../savedState";

interface Props {
  partner: Partner;
  state: SavedState;
  page: string;
  locked: boolean;
  sent: boolean;
  onSent: () => void;
}

type Problem = { field: LeadField | null; text: string };

export function LeadForm({ partner, state, page, locked, sent, onSent }: Props) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const form = useRef<HTMLFormElement>(null);

  if (sent) {
    return (
      <section className="lead lead-done" role="status">
        <h2>{partner.demo ? "This is where the student sees a thank you" : `Sent to ${partner.name}`}</h2>
        <p>
          {partner.demo
            ? "On your site, the contact details, marks and open routes would now be in your sheet or CRM. In this preview, nothing was sent."
            : "They have your contact details and this result, and will get in touch."}
        </p>
      </section>
    );
  }

  const fail = (field: LeadField | null, text: string) => {
    setProblem({ field, text });
    if (field) form.current?.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(form.current!);
    const value = (key: string) => String(data.get(key) ?? "");
    const body: LeadRequest = {
      partner: partner.id,
      name: value("name"), email: value("email"), phone: value("phone"), message: value("message"),
      consent: data.get("consent") === "on",
      website: value("website"),
      page, state,
    };
    setBusy(true);
    setProblem(null);
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const reply = (await response.json().catch(() => ({}))) as { error?: string; field?: LeadField };
      if (response.ok) onSent();
      else if (response.status === 422 || response.status === 429) fail(reply.field ?? null, reply.error ?? "Check your details and send again.");
      else fail(null, undelivered(partner));
    } catch {
      fail(null, undelivered(partner));
    } finally {
      setBusy(false);
    }
  };

  const invalid = (field: LeadField) => (problem?.field === field ? { "aria-invalid": true, "aria-describedby": "lead-problem" } : {});

  return (
    <section className="lead no-print">
      <h2>{locked ? "See your full plan" : `Go through this with ${partner.name}`}</h2>
      <p className="hint">
        {locked
          ? `Send your details to ${partner.name} to open your next steps, the university list and the documents to collect.`
          : `Send this result to ${partner.name} and a counsellor can start from your marks.`}
      </p>
      <form ref={form} onSubmit={submit} noValidate>
        <div className="lead-grid">
          <label className="field"><span>Name</span><input name="name" autoComplete="name" maxLength={80} required {...invalid("name")} /></label>
          <label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" maxLength={120} required {...invalid("email")} /></label>
          <label className="field"><span>Phone or WhatsApp (optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={24} {...invalid("phone")} /></label>
          <label className="field"><span>Question (optional)</span><input name="message" maxLength={500} /></label>
        </div>
        <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <label className="check">
          <input type="checkbox" name="consent" required {...invalid("consent")} />
          <span>
            {consentText(partner.name)}
            {partner.privacyUrl && <> <a href={partner.privacyUrl} target="_blank" rel="noopener">Privacy policy</a></>}
          </span>
        </label>
        <p id="lead-problem" className="error" role="alert">{problem?.text}</p>
        <button className="primary" aria-disabled={busy}>{busy ? "Sending" : `Send to ${partner.name}`}</button>
      </form>
    </section>
  );
}

const undelivered = (partner: Partner) =>
  partner.contactEmail
    ? `Your details could not be sent. Try again, or write to ${partner.contactEmail}.`
    : "Your details could not be sent. Try again in a minute.";
