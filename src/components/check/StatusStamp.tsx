import { Status } from "../../engine/eligibility";

export const STATUS_TEXT: Record<Status, string> = {
  yes: "Open to you",
  confirm: "Open, with a condition",
  no: "Not open yet",
};

/** Keyed on status, so a change of verdict replays the stamp animation and reads as news. */
export function StatusStamp({ status }: { status: Status }) {
  return <span key={status} className="stamp">{STATUS_TEXT[status]}</span>;
}
