import { buildLead, Lead } from "../src/lead";
import { leadSecretName, Partner, PARTNER_ID, partnerById } from "../src/partners";

/**
 * Two jobs the static site cannot do: let an agency's own website, and no other, show its embed,
 * and hand a student's details to that agency. Nothing is stored, and personal data is never logged.
 */
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  LEAD_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  [secret: string]: unknown;
}

const MAX_BODY = 20_000;
const DELIVERY_TIMEOUT = 8_000;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const embed = /^\/embed\/([^/]+)\/?$/.exec(url.pathname);
    if (embed) return serveEmbed(request, env, embed[1]);
    if (url.pathname === "/api/lead") return takeLead(request, env, url);
    if (url.pathname.startsWith("/api/")) return json({ error: "Not found." }, 404);
    return env.ASSETS.fetch(request);
  },
};

function frameAncestors(partner: Partner | undefined): string {
  const sites = (partner?.domains ?? []).flatMap((d) => [`https://${d}`, `https://*.${d}`]);
  return ["frame-ancestors 'self'", ...sites].join(" ");
}

async function serveEmbed(request: Request, env: Env, id: string): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const partner = PARTNER_ID.test(id) ? partnerById(id) : undefined;

  if (!partner?.active) {
    return new Response("<!doctype html><meta charset=utf-8><title>Not available</title><p>This eligibility check is not available right now.</p>", {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": `default-src 'none'; ${frameAncestors(partner)}`, "Cache-Control": "no-store" },
    });
  }

  const page = await env.ASSETS.fetch(new Request(new URL("/embed", request.url), { method: request.method }));
  const headers = new Headers(page.headers);
  // The site as a whole refuses to be framed; only this page may be, and only on the agency's domains.
  headers.delete("X-Frame-Options");
  headers.delete("Cross-Origin-Opener-Policy");
  headers.delete("ETag");
  headers.set("Content-Security-Policy", [
    "default-src 'self'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self' data:", "connect-src 'self'",
    "object-src 'none'", "base-uri 'self'", "form-action 'none'", frameAncestors(partner), "upgrade-insecure-requests",
  ].join("; "));
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  headers.set("X-Robots-Tag", "noindex");
  return new Response(page.body, { status: page.status, headers });
}

async function takeLead(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Use POST." }, 405, { Allow: "POST" });
  // The form runs inside our own embed page, so a genuine request always comes from this origin.
  if (request.headers.get("Origin") !== url.origin) return json({ error: "Not allowed." }, 403);
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) return json({ error: "Send JSON." }, 415);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "Too large." }, 413);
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
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (env.LEAD_LIMIT && !(await env.LEAD_LIMIT.limit({ key: `${partner.id}:${ip}` })).success) {
    return json({ error: "Too many tries. Wait a minute, then send again." }, 429);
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
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers } });
}
