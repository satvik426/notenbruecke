/** Encodes form state into a URL-safe string so a result can be shared as a link. Nothing leaves the browser. */
export function encodeState(obj: unknown): string {
  const json = JSON.stringify(obj, (_k, v) => (typeof v === "number" && !Number.isFinite(v) ? null : v));
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeState(s: string): Record<string, unknown> | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const parsed = JSON.parse(json, (_k, v) => (v === null ? NaN : v));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Reads a shared result from ?r=, then removes it from the address bar so later edits are not overridden on reload. */
export function takeSharedState(): Record<string, unknown> | null {
  const param = new URLSearchParams(window.location.search).get("r");
  if (!param) return null;
  window.history.replaceState(null, "", window.location.pathname + window.location.hash);
  return decodeState(param);
}
