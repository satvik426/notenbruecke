import { useId, useRef } from "react";
import { useSlidingFill } from "../hooks/useSlidingFill";

interface Props<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  small?: boolean;
}

/** Two or three short choices with the same sliding pill as the navigation. Native radios give arrow keys for free. */
export function PillToggle<T extends string>({ label, options, value, onChange, small }: Props<T>) {
  const name = useId();
  const group = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useSlidingFill(group, fill, "label.is-selected", value);
  return (
    <div className={`toggle${small ? " small" : ""} no-print`} role="radiogroup" aria-label={label} ref={group}>
      <span className="fill" ref={fill} aria-hidden="true" />
      {options.map((o) => (
        <label key={o.value} className={value === o.value ? "is-selected" : undefined}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </div>
  );
}
