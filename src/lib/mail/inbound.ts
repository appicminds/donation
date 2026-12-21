import "server-only";
import type { Payload } from "payload";
import type { MailThread, User } from "@/payload-types";
import { htmlToText, mailDomain, messageIds, normalizeSubject, parseAddress, snippetOf } from "./address";
import { MAX_ATTACHMENT_BYTES, MAX_MESSAGE_ATTACHMENT_BYTES, saveMailFile } from "./files";
import { resendClient } from "./resend";
import { createThread, touchThread } from "./threads";
import { pickThread, routeRecipients, spamVerdict, type Mailbox } from "./routing";

/** What the `email.received` webhook tells us (the body is fetched separately). */
export type ReceivedEvent = {
  email_id: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  received_for?: string[];
  subject: string;
};

const MAX_HTML = 2_000_000;
const MAX_TEXT = 500_000;

async function mailboxes(payload: Payload): Promise<Mailbox[]> {
  const users = await payload.find({
    collection: "users",
    overrideAccess: true,
    depth: 0,
    limit: 500,
    pagination: false,
    where: { "mailbox.localPart": { exists: true } },
  });
  return users.docs
    .filter((u: User) => u.mailbox?.localPart && (u.roles.includes("mail") || u.roles.includes("super_admin")))
    .map((u: User) => ({ userId: u.id, localPart: u.mailbox!.localPart!, catchAll: Boolean(u.mailbox?.catchAll) }));
}

type Downloaded = {
  filename: string;
  contentType: string;
  size: number;
  contentId?: string;
  inline: boolean;
  bytes: Uint8Array;
};

async function downloadAttachments(emailId: string, log: Payload["logger"]): Promise<Downloaded[]> {
  const resend = resendClient()!;
  const out: Downloaded[] = [];
  let total = 0;
  const { data, error } = await resend.emails.receiving.attachments.list({ emailId });
  if (error) throw new Error(`Resend attachments: ${error.message}`);
  for (const a of data?.data ?? []) {
    if (a.size > MAX_ATTACHMENT_BYTES || total + a.size > MAX_MESSAGE_ATTACHMENT_BYTES) {
      log.warn({ msg: `[mail] attachment skipped (too large): ${a.filename ?? a.id}` });
      continue;
    }
    const res = await fetch(a.download_url);
    if (!res.ok) throw new Error(`Attachment download failed: ${res.status}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    total += bytes.byteLength;
    out.push({
      filename: (a.filename || "attachment").slice(0, 200),
      contentType: a.content_type || "application/octet-stream",
      size: bytes.byteLength,
      contentId: a.content_id,
      inline: a.content_disposition === "inline",
      bytes,
    });
  }
  return out;
}

/**
 * Files one received email into each recipient's mailbox. Safe to run twice for
 * the same email: a mailbox that already has it is skipped.
 */
export async function processInbound(payload: Payload, event: ReceivedEvent): Promise<string> {
  const domain = mailDomain();
  const resend = resendClient();
  if (!domain || !resend) throw new Error("Mail is not configured (MAIL_DOMAIN / RESEND_API_KEY)");

  const owners = routeRecipients(
    [...(event.received_for ?? []), ...event.to, ...(event.cc ?? []), ...(event.bcc ?? [])],
    await mailboxes(payload),
    domain,
  );
  if (!owners.length) return "dropped: no mailbox for these recipients";

  const { data: email, error } = await resend.emails.receiving.get(event.email_id);
  if (error || !email) throw new Error(`Resend receiving.get: ${error?.message ?? "no data"}`);

  const headers = email.headers ?? {};
  const header = (name: string) => Object.entries(headers).find(([k]) => k.toLowerCase() === name)?.[1] ?? "";
  const from = parseAddress(email.from) ?? { email: email.from.toLowerCase() };
  const to = email.to.map((a) => parseAddress(a)).filter(Boolean);
  const cc = (email.cc ?? []).map((a) => parseAddress(a)).filter(Boolean);
  const html = email.html ? email.html.slice(0, MAX_HTML) : null;
  const text = (email.text ?? (html ? htmlToText(html) : "")).slice(0, MAX_TEXT);
  const snippet = snippetOf(text);
  const subject = (email.subject || "(no subject)").slice(0, 500);
  const inReplyTo = header("in-reply-to");
  const references = header("references");
  const relatedIds = [...new Set([...messageIds(inReplyTo), ...messageIds(references)])];
  const verdict = spamVerdict(headers);
  const at = new Date(email.created_at);
  const participants = [from.email, ...to.map((a) => a!.email), ...cc.map((a) => a!.email)];

  const files = email.attachments?.length ? await downloadAttachments(email.id, payload.logger) : [];
  const visibleFiles = files.filter((f) => !f.inline);

  const results: string[] = [];
  for (const owner of owners) {
    const existing = await payload.count({
      collection: "mail-messages",
      overrideAccess: true,
      where: { and: [{ owner: { equals: owner } }, { resendEmailId: { equals: email.id } }] },
    });
    if (existing.totalDocs) {
      results.push(`${owner}:duplicate`);
      continue;
    }

    const thread = await findThread(payload, owner, relatedIds, subject, from.email, at);
    const update = {
      owner,
      subject,
      participants,
      snippet,
      at,
      direction: "in" as const,
      hasAttachments: visibleFiles.length > 0,
      spam: Boolean(verdict),
    };
    const t = thread ?? (await createThread(payload, update));

    const message = await payload.create({
      collection: "mail-messages",
      overrideAccess: true,
      data: {
        owner,
        thread: t.id,
        direction: "in",
        read: false,
        fromName: from.name ?? null,
        fromEmail: from.email,
        to,
        cc,
        replyTo: email.reply_to?.[0] ?? null,
        subject,
        snippet,
        text,
        html,
        messageIdHeader: email.message_id || null,
        inReplyTo: inReplyTo || null,
        references: references || null,
        resendEmailId: email.id,
        status: "received",
        sentAt: at.toISOString(),
        spamVerdict: verdict,
      },
    });

    for (const f of files) {
      const storageKey = await saveMailFile(f.bytes);
      await payload.create({
        collection: "mail-attachments",
        overrideAccess: true,
        data: {
          owner,
          message: message.id,
          filename: f.filename,
          contentType: f.contentType,
          size: f.size,
          storageKey,
          contentId: f.contentId ?? null,
          inline: f.inline,
        },
      });
    }

    await touchThread(payload, thread ?? t, update);
    results.push(`${owner}:${thread ? "threaded" : "new"}`);
  }
  return `delivered ${results.join(", ")}`;
}

/** Same thread by In-Reply-To/References, otherwise same subject with the same correspondent within 30 days. */
async function findThread(
  payload: Payload,
  owner: number,
  relatedIds: string[],
  subject: string,
  fromEmail: string,
  at: Date,
): Promise<MailThread | null> {
  if (relatedIds.length) {
    const hit = await payload.find({
      collection: "mail-messages",
      overrideAccess: true,
      depth: 1,
      limit: 1,
      sort: "-sentAt",
      where: { and: [{ owner: { equals: owner } }, { messageIdHeader: { in: relatedIds } }] },
    });
    const t = hit.docs[0]?.thread;
    if (t && typeof t === "object") return t;
  }
  const normalized = normalizeSubject(subject);
  if (!normalized) return null;
  const candidates = await payload.find({
    collection: "mail-threads",
    overrideAccess: true,
    depth: 0,
    limit: 10,
    sort: "-lastMessageAt",
    where: { and: [{ owner: { equals: owner } }, { normalizedSubject: { equals: normalized } }] },
  });
  return pickThread(candidates.docs, fromEmail, at);
}
