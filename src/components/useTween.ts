import { useEffect, useRef, useState } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Eases a number toward its new value. An interrupted tween continues from where it is,
 * so fast typing never jumps. Returns the target immediately when motion is reduced.
 */
export function useTween(value: number | null, duration = 340): number | null {
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const start = current.current;
    if (value === null || start === null || reduceMotion()) {
      current.current = value;
      setShown(value);
      return;
    }
    const t0 = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = start + (value - start) * eased;
      current.current = v;
      setShown(v);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Browsers pause animation frames in hidden tabs; never leave a stale number on screen.
    const settle = window.setTimeout(() => {
      cancelAnimationFrame(frame);
      current.current = value;
      setShown(value);
    }, duration + 80);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [value, duration]);

  return shown;
}
