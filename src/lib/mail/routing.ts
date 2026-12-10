import type { MailMessage } from "@/payload-types";
import type { MailFolder } from "@/payload/collections/Mail";
import { localPartOf } from "./address";

/** Pure routing, threading and spam rules for received mail (unit-tested). */

export type Mailbox = { userId: number; localPart: string; catchAll: boolean };

/**
 * Which staff mailboxes receive a message. Addresses on our domain go to the
 * mailbox with that local part (`ali+news@` counts as `ali@`); any address on
 * our domain with no mailbox goes to the catch-all mailbox(es).
 */
export function routeRecipients(addresses: string[], boxes: Mailbox[], domain: string): number[] {
  const byLocal = new Map(boxes.map((b) => [b.localPart.toLowerCase(), b.userId]));
  const out = new Set<number>();
  let unmatched = false;
  for (const raw of addresses) {
    const email = raw.match(/<([^<>]+)>/)?.[1] ?? raw;
    const local = localPartOf(email, domain);
    if (!local) continue;
    const id = byLocal.get(local);
    if (id) out.add(id);
    else unmatched = true;
  }
  if (unmatched) for (const b of boxes) if (b.catchAll) out.add(b.userId);
  return [...out];
}

const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

/** Among same-subject threads (newest first), the one this sender is part of, if recent. */
export function pickThread<T extends { participants?: unknown; lastMessageAt?: string | null }>(
  candidates: T[],
  fromEmail: string,
  at: Date,
): T | null {
  const sender = fromEmail.toLowerCase();
  return (
    candidates.find((t) => {
      const people = Array.isArray(t.participants) ? t.participants.map((p) => String(p).toLowerCase()) : [];
      const last = t.lastMessageAt ? new Date(t.lastMessageAt).getTime() : 0;
      return people.includes(sender) && Math.abs(at.getTime() - last) <= THIRTY_DAYS;
    }) ?? null
  );
}

/** A reason to file a message under Spam, or null. Uses the receiving server's verdicts. */
export function spamVerdict(headers: Record<string, string>): string | null {
  const get = (name: string) => Object.entries(headers).find(([k]) => k.toLowerCase() === name)?.[1] ?? "";
  if (/^\s*yes/i.test(get("x-spam-flag"))) return "spam-flag";
  const auth = get("authentication-results");
  if (/\bdmarc=fail\b/i.test(auth)) return "dmarc-fail";
  if (/\bspf=fail\b/i.test(auth) && /\bdkim=(fail|none)\b/i.test(auth)) return "spf-dkim-fail";
  return null;
}

/** Folder an existing thread moves to when a new message arrives (Gmail: replies bring a thread back to the inbox). */
export function folderAfterIncoming(current: MailFolder, spam: boolean): MailFolder {
  if (current === "trash" || current === "spam") return current;
  if (spam) return current === "inbox" ? "inbox" : current;
  return current === "sent" || current === "archive" ? "inbox" : current;
}

type Status = MailMessage["status"];

/** Delivery statuses only move forward, so late or out-of-order events cannot undo a bounce. */
const RANK: Record<Status, number> = {
  received: 0,
  draft: 0,
  queued: 1,
  sent: 2,
  delayed: 3,
  delivered: 4,
  failed: 5,
  bounced: 5,
  complained: 6,
};

export function nextMailStatus(current: Status, incoming: Status): Status {
  return RANK[incoming] > RANK[current] ? incoming : current;
}
