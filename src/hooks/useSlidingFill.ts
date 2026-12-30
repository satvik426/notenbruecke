import { RefObject, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

/**
 * Slides a filled pill to the chosen option, also across lines. The pill takes its new size at once and
 * only its position is animated: a transform runs on the compositor, and the round ends never stretch.
 */
export function useSlidingFill(group: RefObject<HTMLElement | null>, fill: RefObject<HTMLElement | null>, selected: string, key: unknown) {
  const last = useRef<string | null>(null);

  useLayoutEffect(() => {
    const el = group.current!;
    const place = (slide: boolean) => {
      const option = el.querySelector<HTMLElement>(selected);
      const pill = fill.current;
      if (!option || !pill) return;
      const to = `translate(${option.offsetLeft}px, ${option.offsetTop}px)`;
      const from = last.current;
      last.current = to;
      pill.style.width = `${option.offsetWidth}px`;
      pill.style.height = `${option.offsetHeight}px`;
      pill.style.transform = to;
      if (slide && from && from !== to && !prefersReducedMotion()) {
        pill.animate({ transform: [from, to] }, { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      }
    };
    place(true);
    // The web font or a turned phone changes the sizes; the pill then follows without sliding.
    const sizes = new ResizeObserver(() => place(false));
    sizes.observe(el);
    for (const child of Array.from(el.children)) if (child !== fill.current) sizes.observe(child);
    return () => sizes.disconnect();
  }, [key]);
}
