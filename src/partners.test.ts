import { describe, expect, it } from "vitest";
import { leadSecretName, PARTNER_ID, PARTNERS, partnerById, withPreview } from "./partners";
import { brandTokens, contrast } from "./partners/theme";

const demo = partnerById("demo")!;
const LOGOS = Object.keys(import.meta.glob("../public/partners/*")).map((path) => path.replace("../public", ""));

describe("partner list", () => {
  it("has valid, unique entries", () => {
    expect(new Set(PARTNERS.map((p) => leadSecretName(p.id))).size).toBe(PARTNERS.length);
    for (const p of PARTNERS) {
      expect(p.id).toMatch(PARTNER_ID);
      expect(p.accent).toMatch(/^#[0-9a-f]{6}$/);
      expect(p.countries.length).toBeGreaterThan(0);
      for (const d of p.domains) expect(d).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/);
      if (p.logo) expect(LOGOS).toContain(p.logo);
      if (!p.demo) {
        expect(p.domains.length).toBeGreaterThan(0);
        expect(p.privacyUrl).toMatch(/^https:\/\//);
        expect(p.contactEmail).toContain("@");
      }
    }
  });
});

describe("preview", () => {
  it("applies a name and colour to the demo", () => {
    const p = withPreview(demo, new URLSearchParams({ name: "  North   Way ", color: "AA3300", gate: "1" }));
    expect(p).toMatchObject({ name: "North Way", accent: "#aa3300", gate: true });
  });
  it("ignores bad values", () => {
    const p = withPreview(demo, new URLSearchParams({ name: "\u0000<>", color: "red;}" }));
    expect(p).toMatchObject({ name: demo.name, accent: demo.accent });
  });
  it("never restyles a real agency", () => {
    const real = { ...demo, id: "real", demo: undefined };
    expect(withPreview(real, new URLSearchParams({ name: "Other" }))).toBe(real);
  });
});

describe("brand colours", () => {
  it("stay readable for any colour an agency picks", () => {
    const steps = ["00", "33", "66", "99", "cc", "ff"];
    for (const r of steps) for (const g of steps) for (const b of steps) {
      const t = brandTokens(`#${r}${g}${b}`);
      expect(contrast(t["--accent"], "#f1f2f4")).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t["--primary-ink"], t["--primary-bg"])).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("leave a dark brand colour as it is", () => {
    expect(brandTokens("#1f5fa8")["--primary-bg"]).toBe("#1f5fa8");
  });
});
