import { useEffect, useRef, useState } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Tweens the displayed grade toward its new value so edits read as a change, not a flicker. */
export function AnimatedGrade({ value }: { value: number | null }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    if (value === null || from.current === null || reduceMotion()) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    const DURATION = 320;
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(start + (value - start) * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      from.current = value;
    };
  }, [value]);

  return (
    <span className={`grade ${shown === null ? "grade-empty" : ""}`}>
      {shown === null ? "–" : (Math.round(shown * 10) / 10).toFixed(1).replace(".", ",")}
    </span>
  );
}
