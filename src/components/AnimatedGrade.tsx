import { useTween } from "../hooks/useTween";

/** The headline grade, tweened so an edit reads as a change rather than a flicker. */
export function AnimatedGrade({ value }: { value: number | null }) {
  const shown = useTween(value);
  return (
    <span className={`grade ${shown === null ? "grade-empty" : ""}`}>
      {shown === null ? "–" : (Math.round(shown * 10) / 10).toFixed(1).replace(".", ",")}
    </span>
  );
}
