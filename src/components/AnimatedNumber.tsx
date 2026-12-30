import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "../hooks/motion";

interface Props {
  value: number;
  /** Must be a stable function, defined outside the component that uses it. */
  format: (value: number) => string;
}

const DURATION = 360;

/**
 * Counts to a new value. It writes to the text node directly, so React renders once per change and
 * not once per frame. An interrupted count goes on from the number on screen.
 */
export function AnimatedNumber({ value, format }: Props) {
  const el = useRef<HTMLSpanElement>(null);
  const current = useRef<number | null>(null);

  useLayoutEffect(() => {
    const node = el.current!;
    const show = (v: number) => {
      current.current = v;
      // Most frames round to the text already on screen; writing it again would cost a layout.
      const text = format(v);
      if (node.textContent !== text) node.textContent = text;
    };
    const start = current.current;
    if (start === null || start === value || prefersReducedMotion() || document.hidden) {
      show(value);
      return;
    }
    let frame = 0;
    let t0 = 0;
    const tick = (t: number) => {
      t0 ||= t;
      const p = Math.min(1, (t - t0) / DURATION);
      show(p === 1 ? value : start + (value - start) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Browsers pause animation frames in hidden tabs; never leave a stale number on screen.
    const settle = window.setTimeout(() => { cancelAnimationFrame(frame); show(value); }, DURATION + 120);
    return () => { cancelAnimationFrame(frame); window.clearTimeout(settle); };
  }, [value, format]);

  return <span ref={el} />;
}
