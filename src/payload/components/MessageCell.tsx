import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";
import { MessagePreview, type PreviewMessage } from "./MessagePreview";

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);

/**
 * First column of "Messages for Review" and "Contact messages": the usual link
 * to the record, plus a Preview button that opens the whole message in a
 * pop-up without leaving the list.
 */
export function MessageCell({
  cellData,
  collectionSlug,
  link,
  linkURL,
  rowData,
  payload,
}: DefaultServerCellComponentProps) {
  const label = text(cellData) ?? "—";
  const row = (rowData ?? {}) as Record<string, unknown>;
  const url = linkURL || `${payload.config.routes.admin}/collections/${collectionSlug}/${row.id}`;
  const memory = collectionSlug === "memories";
  const photo = row.photo && typeof row.photo === "object" ? (row.photo as { id: number | string }).id : row.photo;
  const topicField = payload.collections[collectionSlug]?.config.flattenedFields.find((f) => f.name === "topic");
  const topic =
    topicField && "options" in topicField
      ? topicField.options.find((o) => typeof o === "object" && o.value === row.topic)
      : undefined;
  const message: PreviewMessage = {
    heading: memory ? "Tribute or memory" : "Contact message",
    body: text(row.message) ?? "",
    photoId: typeof photo === "number" || typeof photo === "string" ? photo : null,
    status: text(row.status),
    receivedAt: text(row.createdAt),
    details: (
      [
        ["Name", text(row.name)],
        ["Relationship", text(row.relationship)],
        ["Country", text(row.country)],
        ["Email", text(row.email)],
        ["Topic", topic && typeof topic === "object" ? String(topic.label) : null],
        ["May be shown publicly", memory ? (row.publicConsent ? "Yes" : "No") : null],
        ["Shown as", memory ? (row.showName ? "Name, relationship and country" : "Anonymous") : null],
      ] as [string, string | null][]
    ).filter((d): d is [string, string] => d[1] !== null),
  };
  return (
    <span className="ck-message-cell">
      {link === false ? <span>{label}</span> : <Link href={url}>{label}</Link>}
      <MessagePreview message={message} href={url} action={memory ? "Open to approve or reject" : "Open message"} />
    </span>
  );
}
