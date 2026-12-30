import { assess } from "./engine/assess";
import { boardById } from "./engine/boards";
import { countryById } from "./engine/countries";
import { fieldById } from "./engine/fields";
import { Partner } from "./partners";
import { sanitizeState } from "./savedState";

/** What the embed posts to /api/lead. Everything in it is untrusted. */
export interface LeadRequest {
  partner: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  /** Page the embed was shown on. */
  page: string;
  /** Hidden from people; only bots fill it in. */
  website: string;
  state: unknown;
}

/** What the agency receives: flat, so a spreadsheet, Zapier, Make, n8n or a CRM can map it directly. */
export interface Lead {
  event: "lead";
  partner: string;
  submitted_at: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  country: string;
  board: string;
  percentage: number;
  german_grade: string;
  subject_area: string;
  open_routes: string;
  routes_to_confirm: string;
  closed_routes: string;
  page: string;
  consent: string;
  summary: string;
}

export type LeadField = "name" | "email" | "phone" | "consent" | "state";
export type LeadResult = { ok: true; lead: Lead } | { ok: false; field: LeadField; error: string };

export const consentText = (agency: string) =>
  `I agree that ${agency} receives my contact details and this result, and may contact me about studying abroad. If I am under 18, my parent or guardian agrees too.`;

const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\p{C}/gu, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Drops leading characters that a spreadsheet would read as the start of a formula. */
const words = (v: unknown, max: number) => text(v, max).replace(/^[=+@\-\s]+/, "");

/** Starts with a letter or digit, so an address can never be read as a formula in a sheet or CSV export. */
const EMAIL = /^[\p{L}\p{N}_][\p{L}\p{M}\p{N}._%+'-]*@[\p{L}\p{M}\p{N}-]+(?:\.[\p{L}\p{M}\p{N}-]+)*\.[\p{L}\p{M}\p{N}-]{2,}$/u;
const PHONE = /^\+?[\d\s()./-]{7,24}$/;

/** The page the embed was on. Anything outside the agency's own sites is dropped, so nobody can plant a link. */
function cleanPage(v: unknown, domains: string[]): string {
  try {
    const u = new URL(text(v, 500));
    const own = domains.some((d) => u.hostname === d || u.hostname.endsWith(`.${d}`));
    return own && (u.protocol === "https:" || u.protocol === "http:") ? u.origin + u.pathname : "";
  } catch {
    return "";
  }
}

/**
 * Checks a request and builds the lead. The result is worked out again from the marks on the server,
 * so the grade an agency receives always comes from the rules engine and not from the browser.
 */
export function buildLead(partner: Partner, input: unknown, now: Date): LeadResult {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const name = words(o.name, 80);
  if (name.length < 2) return { ok: false, field: "name", error: "Enter your name." };
  const email = text(o.email, 120);
  if (!EMAIL.test(email)) return { ok: false, field: "email", error: "Enter a valid email address." };
  const phone = text(o.phone, 24);
  if (phone && (!PHONE.test(phone) || phone.replace(/\D/g, "").length < 7)) {
    return { ok: false, field: "phone", error: "Enter a valid phone number, or leave it empty." };
  }
  if (o.consent !== true) return { ok: false, field: "consent", error: "Tick the box to agree before you send." };

  const state = sanitizeState(o.state);
  const result = assess(state);
  if (result.percentage === null || !result.routes || !partner.countries.includes(state.country)) {
    return { ok: false, field: "state", error: "Enter your marks first." };
  }

  const titles = (status: "yes" | "confirm" | "no") =>
    result.routes!.filter((r) => r.status === status).map((r) => r.title).join("; ");
  const grade = state.country === "de" && result.conversion?.grade != null
    ? result.conversion.grade.toFixed(1).replace(".", ",") : "";
  const percentage = Math.floor(result.percentage * 100 + 1e-9) / 100;
  const { name: country, phrase } = countryById(state.country);
  const board = boardById(state.board).name;
  const field = fieldById(state.field).name;

  return {
    ok: true,
    lead: {
      event: "lead",
      partner: partner.id,
      submitted_at: now.toISOString(),
      name, email, phone,
      message: words(o.message, 500),
      country, board, percentage,
      german_grade: grade,
      subject_area: field,
      open_routes: titles("yes"),
      routes_to_confirm: titles("confirm"),
      closed_routes: titles("no"),
      page: cleanPage(o.page, partner.domains),
      consent: consentText(partner.name),
      summary: `${name}: ${board}, ${percentage.toFixed(2)}%${grade ? `, German grade ${grade}` : ""}. Wants ${field} in ${phrase}.`,
    },
  };
}
