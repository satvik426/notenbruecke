import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PARTNERS } from "../src/partners";
import worker, { networkOf } from "./index";

const HOST = "https://tool.example";
const agency = {
  id: "north-way", name: "North Way", accent: "#1f5fa8", countries: ["de" as const], domains: ["northway.example"],
  privacyUrl: "https://northway.example/privacy", contactEmail: "hello@northway.example", gate: false, active: true,
};
const state = { country: "de", board: "cbse", nmin: 33, mode: "overall", overall: "84.6", field: "tech" };
const good = {
  partner: "north-way", name: "Asha Rao", email: "asha@example.com", phone: "+91 98765 43210", message: "Which intake?",
  consent: true, website: "", page: "https://northway.example/germany?utm=1#x", state,
};

const env = (extra = {}) => ({
  ASSETS: { fetch: async () => new Response("<html>", { headers: { "Content-Type": "text/html", "X-Frame-Options": "DENY", "Content-Security-Policy": "frame-ancestors 'none'" } }) },
  LEADS_NORTH_WAY: "https://hooks.example/abc",
  ...extra,
});
const post = (body: unknown, headers = {}, e = env()) =>
  worker.fetch(new Request(`${HOST}/api/lead`, {
    method: "POST", headers: { Origin: HOST, "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body),
  }), e);

let hook: ReturnType<typeof vi.fn>;
beforeEach(() => {
  PARTNERS.push({ ...agency }, { ...agency, id: "paused", active: false });
  hook = vi.fn(async () => new Response("ok"));
  vi.stubGlobal("fetch", hook);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { PARTNERS.splice(-2); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("embed page", () => {
  const open = (id: string) => worker.fetch(new Request(`${HOST}/embed/${id}`), env());
  it("may be framed only by the agency's own sites", async () => {
    const r = await open("north-way");
    expect(r.status).toBe(200);
    expect(r.headers.get("X-Frame-Options")).toBeNull();
    expect(r.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self' https://northway.example https://*.northway.example;");
  });
  it("lets no other site frame the demo", async () => {
    expect((await open("demo")).headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self';");
  });
  it("switches off for a paused or unknown agency", async () => {
    for (const id of ["paused", "nobody", "..%2Fx"]) expect((await open(id)).status).toBe(404);
  });
});

describe("lead form", () => {
  it("delivers the result worked out on the server", async () => {
    const r = await post({ ...good, percentage: 99, german_grade: "1,0" });
    expect(await r.json()).toEqual({ ok: true });
    const [url, init] = hook.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://hooks.example/abc");
    const lead = JSON.parse(init.body as string);
    expect(lead).toMatchObject({
      name: "Asha Rao", percentage: 84.6, german_grade: "1,6", country: "Germany",
      page: "https://northway.example/germany",
    });
    expect(lead.consent).toContain("North Way");
  });
  it.each([
    ["name", { name: " " }], ["email", { email: "asha@" }], ["phone", { phone: "call me" }], ["consent", { consent: "yes" }],
    ["state", { state: {} }], ["state", { state: { ...state, country: "it" } }],
  ])("names the field to fix: %s", async (field, patch) => {
    const r = await post({ ...good, ...patch });
    expect(r.status).toBe(422);
    expect(await r.json()).toMatchObject({ field });
    expect(hook).not.toHaveBeenCalled();
  });
  it("refuses other origins, other formats, broken JSON and oversized bodies", async () => {
    expect((await post(good, { Origin: "https://evil.example" })).status).toBe(403);
    expect((await post(good, { "Content-Type": "text/plain" })).status).toBe(415);
    expect((await post("{")).status).toBe(400);
    expect((await post("null")).status).toBe(400);
    expect((await post({ ...good, message: "x".repeat(21_000) })).status).toBe(413);
    expect(hook).not.toHaveBeenCalled();
  });
  it("drops bots, the demo and paused agencies without sending", async () => {
    expect((await post({ ...good, website: "spam" })).status).toBe(200);
    expect(await (await post({ ...good, partner: "demo" })).json()).toEqual({ ok: true, demo: true });
    expect((await post({ ...good, partner: "paused" })).status).toBe(404);
    expect(hook).not.toHaveBeenCalled();
  });
  it("strips spreadsheet formulas from what a visitor types", async () => {
    await post({ ...good, name: '=HYPERLINK("x")', message: "+1+1" });
    const lead = JSON.parse((hook.mock.calls[0] as [string, RequestInit])[1].body as string);
    expect(lead).toMatchObject({ name: 'HYPERLINK("x")', message: "1+1", phone: "+91 98765 43210" });
  });
  it("does not count a form with a mistake towards the limit", async () => {
    const limit = vi.fn(async () => ({ success: true }));
    await post({ ...good, email: "asha@" }, {}, env({ LEAD_LIMIT: { limit } }));
    expect(limit).not.toHaveBeenCalled();
  });
  it("limits repeated tries", async () => {
    const r = await post(good, {}, env({ LEAD_LIMIT: { limit: async () => ({ success: false }) } }));
    expect(r.status).toBe(429);
  });
  it("tries twice, then tells the student", async () => {
    hook.mockResolvedValue(new Response("no", { status: 500 }));
    expect((await post(good)).status).toBe(502);
    expect(hook).toHaveBeenCalledTimes(2);
    const ids = hook.mock.calls.map((c) => JSON.parse((c as [string, RequestInit])[1].body as string).lead_id);
    expect(ids[0]).toBe(ids[1]);
  });
  it("reports a missing lead address, and never logs personal data", async () => {
    expect((await post(good, {}, env({ LEADS_NORTH_WAY: undefined }))).status).toBe(502);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("asha");
  });
});

describe("abuse", () => {
  const sent = () => JSON.parse((hook.mock.calls.at(-1) as [string, RequestInit])[1].body as string);

  it.each(["=1+1@evil.example", "+1@evil.example", "-1@evil.example", "@x.example", "a b@x.example", "a@x", "a@x..example"])(
    "refuses an address that a sheet could run or nobody can own: %s", async (email) => {
      expect((await post({ ...good, email })).status).toBe(422);
    });
  it.each(["asha.rao+uni@mail.example.co.in", "o'neil@example.com", "_a@example.org", "\u0906\u0936\u093e@example.com"])("accepts a real address: %s", async (email) => {
    expect((await post({ ...good, email })).status).toBe(200);
  });
  it.each(["https://evil.example/login", "https://northway.example.evil.example/", "https://evilnorthway.example/", "javascript:alert(1)"])(
    "drops a planted page address: %s", async (page) => {
      await post({ ...good, page });
      expect(sent().page).toBe("");
    });
  it("stops reading an oversized body early, with or without a declared length", async () => {
    let pulled = 0;
    const body = new ReadableStream({ pull(c) { pulled++; c.enqueue(new Uint8Array(8_192)); if (pulled > 500) c.close(); } });
    const r = await worker.fetch(new Request(`${HOST}/api/lead`, {
      method: "POST", headers: { Origin: HOST, "Content-Type": "application/json" }, body, duplex: "half",
    } as RequestInit), env());
    expect(r.status).toBe(413);
    expect(pulled).toBeLessThan(10);
    expect((await post("{}", { "Content-Length": "999999" })).status).toBe(413);
  });
  it("counts every request per network before doing any work, then leads per agency", async () => {
    const keys: string[] = [];
    const limiter = (name: string) => ({ limit: async ({ key }: { key: string }) => { keys.push(`${name} ${key}`); return { success: true }; } });
    await post(good, { "CF-Connecting-IP": "2001:db8:0:7::1" }, env({ REQUEST_LIMIT: limiter("any"), LEAD_LIMIT: limiter("lead"), AGENCY_LIMIT: limiter("agency") }));
    expect(keys).toEqual(["any 2001:db8:0:7::/64", "lead north-way:2001:db8:0:7::/64", "agency north-way"]);
    const full = { limit: async () => ({ success: false }) };
    expect((await post("{", {}, env({ REQUEST_LIMIT: full }))).status).toBe(429);
    expect((await post(good, {}, env({ AGENCY_LIMIT: full }))).status).toBe(429);
  });
  it("treats one IPv6 network as one visitor", () => {
    expect(networkOf("2001:0db8:0001:0002:ffff::9")).toBe(networkOf("2001:db8:1:2:1:2:3:4"));
    expect(networkOf("::1")).toBe("0:0:0:0::/64");
    expect(networkOf("203.0.113.9")).toBe("203.0.113.9");
  });
  it("keeps working when the limiter fails, and hides unexpected errors", async () => {
    expect((await post(good, {}, env({ LEAD_LIMIT: { limit: async () => { throw new Error("down"); } } }))).status).toBe(200);
    const r = await worker.fetch(new Request(`${HOST}/x`), env({ ASSETS: { fetch: async () => { throw new Error("secret detail"); } } }));
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain("secret");
  });
  it("refuses a request the browser marks as coming from another site", async () => {
    expect((await post(good, { "Sec-Fetch-Site": "cross-site" })).status).toBe(403);
  });
  it("puts the security headers on every answer it writes itself, and sends http to https", async () => {
    for (const path of ["/api/lead", "/api/x", "/embed/nobody", "/embed/north-way"]) {
      const { headers } = await worker.fetch(new Request(HOST + path), env());
      expect(headers.get("Strict-Transport-Security")).toContain("max-age");
      expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(headers.get("Content-Security-Policy")).toContain("frame-ancestors");
    }
    const r = await worker.fetch(new Request("http://tool.example/embed/demo"), env());
    expect([r.status, r.headers.get("Location")]).toEqual([308, "https://tool.example/embed/demo"]);
  });
});
