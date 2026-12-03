import { useEffect } from "react";

interface Props {
  message: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
  /** Milliseconds before the toast closes on its own. */
  timeout?: number;
}

/** A short confirmation with one action, used to undo destructive edits instead of asking first. */
export function Toast({ message, actionLabel, onAction, onDismiss, timeout = 6000 }: Props) {
  useEffect(() => {
    const t = window.setTimeout(onDismiss, timeout);
    return () => window.clearTimeout(t);
  }, [message, onDismiss, timeout]);

  return (
    <div className="toast no-print" role="status">
      <span>{message}</span>
      <button className="toast-action" onClick={onAction}>{actionLabel}</button>
      <button className="toast-close" onClick={onDismiss} aria-label="Dismiss">×</button>
    </div>
  );
}
