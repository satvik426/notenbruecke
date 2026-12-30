import { buildLead, Lead } from "../src/lead";
import { leadSecretName, Partner, PARTNER_ID, partnerById } from "../src/partners";

/**
 * Two jobs the static site cannot do: let an agency's own website, and no other, show its embed,
 * and hand a student's details to that agency. Nothing is stored, and personal data is never logged.
 */
interface Limiter { limit(options: { key: string }): Promise<{ success: boolean }> }

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Every request to the form address, per network. Stops floods before any work is done. */
  REQUEST_LIMIT?: Limiter;
  /** Complete enquiries, per network and agency. */
  LEAD_LIMIT?: Limiter;
  /** Complete enquiries for one agency from everywhere, so a botnet cannot fill its sheet or CRM. */
  AGENCY_LIMIT?: Limiter;
  [secret: string]: unknown;
}

const MAX_BODY = 20_000;
const DELIVERY_TIMEOUT = 8_000;

/** _headers covers the static files only, so everything the Worker answers carries these itself. */
const SECURITY = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await route(request, env);
    } catch (error) {
      // The visitor learns nothing about the inside; the log gets the kind of error and no personal data.
      console.error(`Unexpected ${error instanceof Error ? error.name : "error"}`);
      return json({ error: "Something went wrong. Try again in a minute." }, 500);
    }
  },
};

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (url.protocol === "http:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    url.protocol = "https:";
    return new Response(null, { status: 308, headers: { ...SECURITY, Location: url.href } });
  }
  const embed = /^\/embed\/([^/]+)\/?$/.exec(url.pathname);
  if (embed) return serveEmbed(request, env, embed[1]);
  if (url.pathname === "/api/lead") return takeLead(request, env, url);
  if (url.pathname.startsWith("/api/")) return json({ error: "Not found." }, 404);
  return env.ASSETS.fetch(request);
}

function frameAncestors(partner: Partner | undefined): string {
  const sites = (partner?.domains ?? []).flatMap((d) => [`https://${d}`, `https://*.${d}`]);
  return ["frame-ancestors 'self'", ...sites].join(" ");
}

async function serveEmbed(request: Request, env: Env, id: string): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { ...SECURITY, Allow: "GET, HEAD" } });
  const partner = PARTNER_ID.test(id) ? partnerById(id) : undefined;

  if (!partner?.active) {
    return new Response("<!doctype html><meta charset=utf-8><title>Not available</title><p>This eligibility check is not available right now.</p>", {
      status: 404,
      headers: { ...SECURITY, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": `default-src 'none'; ${frameAncestors(partner)}`, "Cache-Control": "no-store" },
    });
  }

  const page = await env.ASSETS.fetch(new Request(new URL("/embed", request.url), { method: request.method }));
  const headers = new Headers(page.headers);
  // The site as a whole refuses to be framed; only this page may be, and only on the agency's domains.
  headers.delete("X-Frame-Options");
  headers.delete("Cross-Origin-Opener-Policy");
  headers.delete("ETag");
  for (const [name, value] of Object.entries(SECURITY)) headers.set(name, value);
  headers.set("Content-Security-Policy", [
    "default-src 'self'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self' data:", "connect-src 'self'",
    "object-src 'none'", "base-uri 'self'", "form-action 'none'", frameAncestors(partner), "upgrade-insecure-requests",
    "require-trusted-types-for 'script'", "trusted-types 'none'",
  ].join("; "));
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  headers.set("X-Robots-Tag", "noindex");
  return new Response(page.body, { status: page.status, headers });
}

async function takeLead(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Use POST." }, 405, { Allow: "POST" });
  // The form runs inside our own embed page, so a genuine request always comes from this origin.
  const site = request.headers.get("Sec-Fetch-Site");
  if (request.headers.get("Origin") !== url.origin || (site && site !== "same-origin")) return json({ error: "Not allowed." }, 403);

  const network = networkOf(request.headers.get("CF-Connecting-IP") ?? "unknown");
  if (!(await allowed(env.REQUEST_LIMIT, network))) return json({ error: WAIT }, 429);
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) return json({ error: "Send JSON." }, 415);

  const raw = await readUpTo(request, MAX_BODY);
  if (raw === null) return json({ error: "Too large." }, 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return json({ error: "Send JSON." }, 400);
  }

  const partner = typeof body.partner === "string" && PARTNER_ID.test(body.partner) ? partnerById(body.partner) : undefined;
  if (!partner?.active) return json({ error: "This form is not available right now." }, 404);

  // A bot that filled the hidden field hears "sent" and learns nothing.
  if (typeof body.website === "string" && body.website !== "") return json({ ok: true });

  const built = buildLead(partner, body, new Date());
  if (!built.ok) return json({ error: built.error, field: built.field }, 422);
  if (partner.demo) return json({ ok: true, demo: true });

  // Counted only once the form is complete, so fixing a typo never locks a student out.
  if (!(await allowed(env.LEAD_LIMIT, `${partner.id}:${network}`)) || !(await allowed(env.AGENCY_LIMIT, partner.id))) {
    return json({ error: WAIT }, 429);
  }

  const target = env[leadSecretName(partner.id)];
  if (typeof target !== "string" || !target.startsWith("https://")) {
    console.error(`No lead address set for ${partner.id}`);
    return json({ error: "Your details could not be sent." }, 502);
  }
  return (await deliver(target, built.lead, partner.id))
    ? json({ ok: true })
    : json({ error: "Your details could not be sent." }, 502);
}

const WAIT = "Too many tries. Wait a minute, then send again.";

/** A limiter that is missing or down lets the request through: losing a student's enquiry would be worse. */
async function allowed(limiter: Limiter | undefined, key: string): Promise<boolean> {
  if (!limiter) return true;
  try {
    return (await limiter.limit({ key })).success;
  } catch {
    console.error("Rate limiter unavailable");
    return true;
  }
}

/** An IPv6 customer owns a whole /64 and can use a new address for every request, so the /64 is what counts. */
export function networkOf(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}

/** Reads the body as text, and stops as soon as it is too large instead of loading it all first. */
async function readUpTo(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** Two attempts, then the student is told, so a lead is never lost without anyone knowing. */
async function deliver(target: string, lead: Lead, partnerId: string): Promise<boolean> {
  // The same id on both attempts lets the receiver drop a duplicate.
  const payload = JSON.stringify({ ...lead, lead_id: crypto.randomUUID() });
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(target, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        signal: AbortSignal.timeout(DELIVERY_TIMEOUT),
      });
      if (response.ok) return true;
      console.error(`Lead delivery for ${partnerId} returned ${response.status}, attempt ${attempt}`);
    } catch {
      console.error(`Lead delivery for ${partnerId} failed, attempt ${attempt}`);
    }
  }
  return false;
}

function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: {
    ...SECURITY, "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", ...headers,
  } });
}
