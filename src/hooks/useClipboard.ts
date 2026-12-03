import { useCallback, useEffect, useRef, useState } from "react";

export type CopyStatus = "idle" | "copied" | "failed";

/** Copies text and reports the outcome for a short while, so a button label can confirm it. */
export function useClipboard(resetAfter = 2000) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      let next: CopyStatus = "failed";
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(text);
          next = "copied";
        }
      } catch {
        /* permission denied or insecure context */
      }
      setStatus(next);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setStatus("idle"), resetAfter);
    },
    [resetAfter],
  );

  return { status, copy };
}
