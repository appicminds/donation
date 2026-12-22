import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

type Tone = "success" | "warn" | "danger" | "info" | "neutral";

/** Colour of each status value across moderation, support and payments lists. */
const TONES: Record<string, Tone> = {
  approved: "success",
  succeeded: "success",
  resolved: "success",
  pending: "warn",
  created: "warn",
  requires_payment: "warn",
  processing: "warn",
  in_progress: "warn",
  partially_refunded: "warn",
  new: "info",
  rejected: "danger",
  failed: "danger",
  disputed: "danger",
  hidden: "neutral",
  removed: "neutral",
  canceled: "neutral",
  refunded: "neutral",
};

/**
 * List-view cell for select status fields: a coloured badge with the option's
 * label instead of the raw value. Links to the document when it is the first column.
 */
export function StatusCell({ cellData, field, link, linkURL }: DefaultServerCellComponentProps) {
  if (typeof cellData !== "string" || !cellData) return <span className="ck-muted">—</span>;
  const options = "options" in field ? field.options : [];
  const option = options.find((o) => (typeof o === "string" ? o : o.value) === cellData);
  const raw = option && typeof option === "object" && typeof option.label === "string" ? option.label : cellData;
  const label = raw.charAt(0).toUpperCase() + raw.slice(1).replace(/_/g, " ");
  const badge = (
    <span className={`ck-status-badge ck-status-badge--${TONES[cellData] ?? "neutral"}`}>
      <span className="ck-status-badge__dot" aria-hidden="true" />
      {label}
    </span>
  );
  return link && linkURL ? <Link href={linkURL}>{badge}</Link> : badge;
}
