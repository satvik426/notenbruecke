import { useClipboard } from "../../hooks/useClipboard";

const LABEL = { idle: "Copy paragraph", copied: "Copied", failed: "Copy failed, select the text instead" } as const;

export function SopCard({ text }: { text: string }) {
  const { status, copy } = useClipboard();
  return (
    <section>
      <h2>A starting line for your SOP</h2>
      <blockquote className="sop">{text}</blockquote>
      <button className="copy no-print" onClick={() => copy(text)} aria-live="polite">{LABEL[status]}</button>
    </section>
  );
}
