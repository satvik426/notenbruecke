import { useId } from "react";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  detail?: string;
  tag?: string;
}

interface Props<T extends string> {
  legend: string;
  options: ChoiceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** "list" stacks full-width rows; "grid" pairs short ones; "chips" lays them out inline. */
  layout?: "list" | "grid" | "chips";
}

/**
 * Native radio inputs styled as options: arrow keys, screen readers and form semantics
 * all come from the browser, so nothing is re-implemented in script.
 */
export function ChoiceList<T extends string>({ legend, options, value, onChange, layout = "list" }: Props<T>) {
  const name = useId();
  return (
    <fieldset className={`choices choices-${layout}`}>
      <legend>{legend}</legend>
      <div className="choices-set">
        {options.map((o) => (
          <label key={o.value} className={`choice${value === o.value ? " is-selected" : ""}`}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {layout !== "chips" && <span className="choice-dot" aria-hidden="true" />}
            <span className="choice-body">
              <span className="choice-label">{o.label}</span>
              {o.detail && <span className="choice-detail">{o.detail}</span>}
            </span>
            {o.tag && <span className="choice-tag">{o.tag}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
