import { useEffect, useState } from "react";
import { DEFAULTS, SavedState, sanitizeState } from "../savedState";
import { takeSharedState } from "../share";

const STORAGE_KEY = "notenbruecke:v1";

/**
 * A shared link is read once per page load, at import time. Reading it inside a state
 * initializer would break under StrictMode, which runs initializers twice: the first run
 * strips ?r= from the address bar and the second would fall back to saved progress.
 */
let sharedOnLoad: Record<string, unknown> | null = typeof window === "undefined" ? null : takeSharedState();

function readStored(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeState(JSON.parse(raw, (_k, v) => (v === null ? NaN : v))) : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function initialState(): SavedState {
  // A shared result wins over saved progress, but never carries someone else's ticked documents.
  return sharedOnLoad ? { ...sanitizeState(sharedOnLoad), docs: [] } : readStored();
}

/** Form state that survives reloads and route changes, seeded from a shared link when there is one. */
export function useFormState() {
  const [state, setState] = useState<SavedState>(initialState);

  useEffect(() => {
    // Committed once, so returning to this page later restores the latest edits, not the link.
    sharedOnLoad = null;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [state]);

  return [state, setState] as const;
}
