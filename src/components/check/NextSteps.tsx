import { memo, useRef } from "react";
import { Step } from "../../engine/nextSteps";
import { useClipboard } from "../../hooks/useClipboard";
import { useFlip } from "../../hooks/useFlip";

const LINK_LABEL = { idle: "Copy link to this result", copied: "Link copied", failed: "Copy failed" } as const;

export const NextSteps = memo(function NextSteps({ steps, shareUrl }: { steps: Step[]; shareUrl?: () => string }) {
  const { status, copy } = useClipboard();
  const list = useRef<HTMLOListElement>(null);
  useFlip(list, [steps.map((s) => s.title).join()]);

  if (!steps.length) return null;
  return (
    <section className="plan">
      <div className="section-head">
        <h2>Your next steps</h2>
        <div className="actions no-print">
          {shareUrl && <button className="ghost" onClick={() => copy(shareUrl())} aria-live="polite">{LINK_LABEL[status]}</button>}
          <button className="ghost" onClick={() => window.print()}>Print summary</button>
        </div>
      </div>
      <ol className="steps" ref={list}>
        {steps.map((st) => (
          <li key={st.title} data-flip-key={st.title}>
            <h3>{st.title}</h3>
            <p>{st.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
});
