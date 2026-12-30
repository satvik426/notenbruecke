import { useId } from "react";
import { COUNTRIES, CountryId } from "../engine/countries";

interface Props {
  value: CountryId;
  onChange: (id: CountryId) => void;
  /** Limits the choice, for an agency that covers only some countries. */
  options?: CountryId[];
}

/**
 * Segmented control on native radios, so arrow keys and screen readers work without script.
 * The glass thumb slides to the chosen option; its position comes from the option's index.
 */
export function CountryPicker({ value, onChange, options }: Props) {
  const name = useId();
  const countries = options ? COUNTRIES.filter((c) => options.includes(c.id)) : COUNTRIES;
  const index = countries.findIndex((c) => c.id === value);
  return (
    <fieldset className="segmented" style={{ ["--count" as string]: countries.length, ["--i" as string]: index }}>
      <legend className="sr-only">Where do you want to study?</legend>
      <span className="segmented-thumb" aria-hidden="true" />
      {countries.map((c) => (
        <label key={c.id} className={value === c.id ? "is-selected" : undefined}>
          <input type="radio" name={name} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} />
          {c.name}
        </label>
      ))}
    </fieldset>
  );
}
