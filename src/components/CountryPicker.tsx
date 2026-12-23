import { useId } from "react";
import { COUNTRIES, CountryId } from "../engine/countries";

interface Props {
  value: CountryId;
  onChange: (id: CountryId) => void;
}

/**
 * Segmented control on native radios, so arrow keys and screen readers work without script.
 * The glass thumb slides to the chosen option; its position comes from the option's index.
 */
export function CountryPicker({ value, onChange }: Props) {
  const name = useId();
  const index = COUNTRIES.findIndex((c) => c.id === value);
  return (
    <fieldset className="segmented" style={{ ["--count" as string]: COUNTRIES.length, ["--i" as string]: index }}>
      <legend className="sr-only">Where do you want to study?</legend>
      <span className="segmented-thumb" aria-hidden="true" />
      {COUNTRIES.map((c) => (
        <label key={c.id} className={value === c.id ? "is-selected" : undefined}>
          <input type="radio" name={name} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} />
          {c.name}
        </label>
      ))}
    </fieldset>
  );
}
