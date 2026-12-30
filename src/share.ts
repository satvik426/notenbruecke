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

const SHARED = /^#\/\?r=([A-Za-z0-9_-]{1,16000})$/;

/** The state sits after the #, a part of the address that browsers never send to a server. */
export const shareLink = (site: string, state: unknown) => `${site}#/?r=${encodeState(state)}`;

/** The encoded state in an address, also from links made before it moved behind the #. */
export const sharedCode = (hash: string, search: string): string | null =>
  SHARED.exec(hash)?.[1] ?? new URLSearchParams(search).get("r");

/** Reads a shared result, then removes it from the address bar so later edits are not overridden on reload. */
export function takeSharedState(): Record<string, unknown> | null {
  const code = sharedCode(window.location.hash, window.location.search);
  if (!code) return null;
  window.history.replaceState(null, "", window.location.pathname + (SHARED.test(window.location.hash) ? "#/" : window.location.hash));
  return decodeState(code);
}
