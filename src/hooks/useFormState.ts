import { useEffect, useRef, useState } from "react";
import { DEFAULTS, SavedState, sanitizeState } from "../savedState";
import { takeSharedState } from "../share";

const STORAGE_KEY = "notenbruecke:v1";

/** Read once per page load, at import time: StrictMode runs state initializers twice and the address is cleared after reading. */
const shared: Record<string, unknown> | null = typeof window === "undefined" ? null : takeSharedState();
/** The latest state while the tab is open, so leaving the page and coming back shows the same thing. */
let live: SavedState | null = null;
/** True while a shared result is only being looked at. Opening a link must never replace the visitor's own saved marks. */
let viewing = shared !== null;

function readStored(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeState(JSON.parse(raw, (_k, v) => (v === null ? NaN : v))) : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function store(state: SavedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: keep working in memory */
  }
}

function initialState(): SavedState {
  if (live) return live;
  // A shared result is shown first, but never carries someone else's ticked documents.
  return shared ? { ...sanitizeState(shared), docs: [] } : readStored();
}

/** Form state that survives reloads and route changes, seeded from a shared link when there is one. */
export function useFormState() {
  const [state, setState] = useState<SavedState>(initialState);
  const first = useRef(state);

  // Saved shortly after the last edit instead of on every keystroke, and at once when the page goes away.
  useEffect(() => {
    live = state;
    if (viewing && state === first.current) return;
    viewing = false;
    const timer = window.setTimeout(() => store(state), 300);
    return () => window.clearTimeout(timer);
  }, [state]);
  useEffect(() => {
    const flush = () => { if (live && !viewing) store(live); };
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, []);

  return [state, setState] as const;
}
