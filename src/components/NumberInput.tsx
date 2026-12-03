import { InputHTMLAttributes, useEffect, useState } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  /** NaN means empty. */
  value: number;
  onValueChange: (value: number) => void;
};

const parse = (text: string) => (text.trim() === "" ? NaN : Number(text));
const format = (value: number) => (Number.isFinite(value) ? String(value) : "");
const same = (a: number, b: number) => a === b || (Number.isNaN(a) && Number.isNaN(b));

/**
 * A number field that keeps what the user typed. A plain controlled number input either
 * receives NaN (which React rejects) or snaps an emptied field back to 0; this one lets the
 * field stay empty or half-typed ("7.") and reports NaN for "nothing valid yet".
 */
export function NumberInput({ value, onValueChange, ...rest }: Props) {
  const [text, setText] = useState(() => format(value));

  // Follow outside changes (example marks, undo, a board's default pass mark) without
  // overwriting a draft that already means the same number.
  useEffect(() => {
    setText((current) => (same(parse(current), value) ? current : format(value)));
  }, [value]);

  return (
    <input
      {...rest}
      type="number"
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onValueChange(parse(e.target.value));
      }}
    />
  );
}
