import { DependencyList, RefObject, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

/**
 * FLIP animation for a list: children marked with data-flip-key glide from their previous
 * position to the new one, and newly added children fade in. Positions are measured relative
 * to the container, so scrolling or content above the list never triggers a false move.
 */
export function useFlip(ref: RefObject<HTMLElement | null>, deps: DependencyList) {
  const positions = useRef<Map<string, number> | null>(null);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const origin = list.getBoundingClientRect().top;
    const previous = positions.current;
    const next = new Map<string, number>();
    const animate = previous !== null && !prefersReducedMotion();

    for (const child of Array.from(list.children) as HTMLElement[]) {
      const key = child.dataset.flipKey;
      if (!key) continue;
      const top = child.getBoundingClientRect().top - origin;
      next.set(key, top);
      if (!animate || typeof child.animate !== "function") continue;

      const before = previous.get(key);
      if (before === undefined) {
        child.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], {
          duration: 220,
          easing: "ease-out",
        });
      } else if (Math.abs(before - top) > 1) {
        child.animate([{ transform: `translateY(${before - top}px)` }, { transform: "none" }], {
          duration: 300,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
      }
    }
    positions.current = next;
    // The caller passes the deps that should trigger a re-measure.
  }, deps);
}
