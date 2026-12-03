import { useEffect, useState } from "react";

/** The value once it has stopped changing for `delay` ms. Used to announce results without reading every keystroke. */
export function useDebouncedValue<T>(value: T, delay = 700): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return settled;
}
