import "server-only";
import { randomUUID } from "node:crypto";
import type { Payload } from "payload";
import type { MailMessage, MailThread, User } from "@/payload-types";
import {
  formatAddress,
  htmlToText,
  mailDomain,
  messageIds,
  parseAddressList,
  snippetOf,
  type Address,
} from "./address";
import { MAX_ATTACHMENT_BYTES, MAX_MESSAGE_ATTACHMENT_BYTES, readMailFile, saveMailFile } from "./files";
import { resendClient } from "./resend";
import { sanitizeEmailHtml } from "./sanitize";
import { createThread, touchThread } from "./threads";

/** A problem the sender can fix; the message is shown to them as is. */
export class MailError extends Error {}

export const DAILY_SEND_LIMIT = 200;
const MAX_RECIPIENTS = 50;

export type OutgoingFile = { filename: string; contentType: string; bytes: Uint8Array };

export type OutgoingMail = {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  html: string;
  /** The message being replied to or forwarded (one of the sender's own). */
  relatedMessageId?: number;
  mode?: "new" | "reply" | "forward";
  attachments?: OutgoingFile[];
  /** Attachments of the related message to include when forwarding. */
  forwardAttachmentIds?: number[];
};

/** The address this user sends from, e.g. `Ali Mensah <ali@domain>`, or null if no mailbox is set up. */
export function senderOf(user: User): Address | null {
  const domain = mailDomain();
  const local = user.mailbox?.localPart;
  if (!domain || !local) return null;
  return { name: user.mailbox?.displayName || user.name || undefined, email: `${local}@${domain}` };
}

export async function sendMail(payload: Payload, user: User, mail: OutgoingMail): Promise<MailMessage> {
  const sender = senderOf(user);
  if (!sender) throw new MailError("Your mailbox address is not set up yet. Ask a super admin to set it on your user.");

  const to = parseAddressList(mail.to);
  const cc = parseAddressList(mail.cc);
  const bcc = parseAddressList(mail.bcc);
  const invalid = [...to.invalid, ...cc.invalid, ...bcc.invalid];
  if (invalid.length) throw new MailError(`Please check these addresses: ${invalid.join(", ")}`);
  const count = to.valid.length + cc.valid.length + bcc.valid.length;
  if (!to.valid.length) throw new MailError("Add at least one recipient in To.");
  if (count > MAX_RECIPIENTS) throw new MailError(`A message can go to at most ${MAX_RECIPIENTS} people.`);

  const subject = mail.subject.trim().slice(0, 300) || "(no subject)";
  if (mail.html.length > 2_000_000) throw new MailError("The message is too long.");
  const html = sanitizeEmailHtml(mail.html, { showImages: true }).html;
  const text = htmlToText(html);

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const sentToday = await payload.count({
    collection: "mail-messages",
    overrideAccess: true,
    where: {
      and: [{ owner: { equals: user.id } }, { direction: { equals: "out" } }, { createdAt: { greater_than: since } }],
    },
  });
  if (sentToday.totalDocs >= DAILY_SEND_LIMIT) {
    throw new MailError(`You have reached the limit of ${DAILY_SEND_LIMIT} messages a day. Try again tomorrow.`);
  }

  // Reply/forward context: only from the sender's own mailbox.
  let related: MailMessage | null = null;
  if (mail.relatedMessageId) {
    const found = await payload.find({
      collection: "mail-messages",
      overrideAccess: true,
      depth: 0,
      limit: 1,
      where: { and: [{ id: { equals: mail.relatedMessageId } }, { owner: { equals: user.id } }] },
    });
    related = found.docs[0] ?? null;
    if (!related) throw new MailError("The original message was not found.");
  }

  // Files: new uploads plus, when forwarding, the original's attachments.
  const files: OutgoingFile[] = [...(mail.attachments ?? [])];
  if (related && mail.forwardAttachmentIds?.length) {
    const originals = await payload.find({
      collection: "mail-attachments",
      overrideAccess: true,
      depth: 0,
      limit: 50,
      where: {
        and: [
          { id: { in: mail.forwardAttachmentIds } },
          { owner: { equals: user.id } },
          { message: { equals: related.id } },
        ],
      },
    });
    for (const a of originals.docs) {
      files.push({
        filename: a.filename,
        contentType: a.contentType ?? "application/octet-stream",
        bytes: await readMailFile(a.storageKey),
      });
    }
  }
  let total = 0;
  for (const f of files) {
    if (f.bytes.byteLength > MAX_ATTACHMENT_BYTES) throw new MailError(`"${f.filename}" is larger than 25 MB.`);
    total += f.bytes.byteLength;
  }
  if (total > MAX_MESSAGE_ATTACHMENT_BYTES) throw new MailError("Attachments add up to more than 35 MB.");

  const domain = mailDomain()!;
  const messageIdHeader = `<${randomUUID()}@${domain}>`;
  const inReplyTo = related?.messageIdHeader ?? null;
  const references = related
    ? [...messageIds(related.references), ...(related.messageIdHeader ? [related.messageIdHeader] : [])]
        .slice(-20)
        .join(" ") || null
    : null;
  const now = new Date();
  const snippet = snippetOf(text);
  const participants = [sender.email, ...to.valid, ...cc.valid, ...bcc.valid].map((a) =>
    typeof a === "string" ? a : a.email,
  );

  const update = {
    owner: user.id,
    subject,
    participants,
    snippet,
    at: now,
    direction: "out" as const,
    hasAttachments: files.length > 0,
  };
  const relatedThread = related ? await threadOf(payload, related) : null;
  const thread = relatedThread ?? (await createThread(payload, update));

  const message = await payload.create({
    collection: "mail-messages",
    overrideAccess: true,
    data: {
      owner: user.id,
      thread: thread.id,
      direction: "out",
      read: true,
      fromName: sender.name ?? null,
      fromEmail: sender.email,
      to: to.valid,
      cc: cc.valid,
      bcc: bcc.valid,
      subject,
      snippet,
      text,
      html,
      messageIdHeader,
      inReplyTo,
      references,
      status: "queued",
      sentAt: now.toISOString(),
    },
  });
  for (const f of files) {
    await payload.create({
      collection: "mail-attachments",
      overrideAccess: true,
      data: {
        owner: user.id,
        message: message.id,
        filename: f.filename,
        contentType: f.contentType,
        size: f.bytes.byteLength,
        storageKey: await saveMailFile(f.bytes),
      },
    });
  }
  await touchThread(payload, thread, update);

  const resend = resendClient();
  let resendEmailId: string | null = null;
  let status: MailMessage["status"] = "sent";
  let statusDetail: string | null = null;
  if (!resend) {
    payload.logger.info({
      msg: `[mail] RESEND_API_KEY not set; not sending "${subject}" to ${to.valid.map((a) => a.email).join(", ")}`,
    });
    statusDetail = "Not sent: RESEND_API_KEY is not set (development)";
  } else {
    const headers: Record<string, string> = { "Message-ID": messageIdHeader };
    if (inReplyTo) headers["In-Reply-To"] = inReplyTo;
    if (references) headers["References"] = references;
    const { data, error } = await resend.emails.send({
      from: formatAddress(sender),
      to: to.valid.map(formatAddress),
      cc: cc.valid.length ? cc.valid.map(formatAddress) : undefined,
      bcc: bcc.valid.length ? bcc.valid.map(formatAddress) : undefined,
      subject,
      html,
      text,
      headers,
      attachments: files.length
        ? files.map((f) => ({ filename: f.filename, contentType: f.contentType, content: Buffer.from(f.bytes) }))
        : undefined,
      tags: [{ name: "source", value: "webmail" }],
    });
    if (error || !data) {
      status = "failed";
      statusDetail = error?.message ?? "Unknown error";
    } else resendEmailId = data.id;
  }

  const saved = await payload.update({
    collection: "mail-messages",
    id: message.id,
    overrideAccess: true,
    data: { status, statusDetail, resendEmailId },
  });

  await payload.create({
    collection: "audit-logs",
    overrideAccess: true,
    data: {
      actor: user.id,
      actorLabel: user.email,
      action: status === "failed" ? "mail send failed" : "mail sent",
      entity: "mail-messages",
      entityId: String(message.id),
      // Recipients and subject only, never the body.
      summary: `${subject} → ${count} recipient(s): ${[...to.valid, ...cc.valid]
        .map((a) => a.email)
        .join(", ")
        .slice(0, 400)}`,
    },
  });

  if (status === "failed") throw new MailError(`The message could not be sent: ${statusDetail}`);
  return saved;
}

async function threadOf(payload: Payload, m: MailMessage): Promise<MailThread> {
  if (typeof m.thread === "object") return m.thread;
  return payload.findByID({ collection: "mail-threads", id: m.thread, overrideAccess: true, depth: 0 });
}
