import { useEffect, useId, useRef } from "react";
import { COUNTRIES, CountryId } from "../engine/countries";
import { prefersReducedMotion } from "../hooks/motion";
import { useSlidingFill } from "../hooks/useSlidingFill";

interface Props {
  value: CountryId;
  onChange: (id: CountryId) => void;
  /** Limits the choice, for an agency that covers only some countries. */
  options?: CountryId[];
}

/** Native radios, so arrow keys and screen readers work without script. */
export function CountryPicker({ value, onChange, options }: Props) {
  const name = useId();
  const countries = options ? COUNTRIES.filter((c) => options.includes(c.id)) : COUNTRIES;
  const group = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useSlidingFill(group, fill, "label.is-selected", value);

  // On a phone the group is one row that swipes sideways; the chosen country is brought to its middle.
  const first = useRef(true);
  useEffect(() => {
    const row = group.current!;
    const chosen = row.querySelector<HTMLElement>("label.is-selected");
    const smooth = !first.current && !prefersReducedMotion();
    first.current = false;
    if (!chosen || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  }, [value]);

  return (
    <fieldset className="countries">
      <legend className="sr-only">Where do you want to study?</legend>
      <div className="countries-set" ref={group}>
        <span className="fill" ref={fill} aria-hidden="true" />
        {countries.map((c) => (
          <label key={c.id} className={value === c.id ? "is-selected" : undefined}>
            <input type="radio" name={name} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} />
            {c.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
