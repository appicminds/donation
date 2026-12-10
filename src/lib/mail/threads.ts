import "server-only";
import type { Payload } from "payload";
import type { MailThread } from "@/payload-types";
import type { MailFolder } from "@/payload/collections/Mail";
import { normalizeSubject } from "./address";
import { folderAfterIncoming } from "./routing";

/**
 * Thread bookkeeping shared by sending and receiving. Counts are recomputed from
 * the messages each time, so concurrent webhook deliveries cannot make them drift.
 */

export type ThreadUpdate = {
  owner: number;
  subject: string;
  participants: string[];
  snippet: string;
  at: Date;
  direction: "in" | "out";
  hasAttachments: boolean;
  /** Folder for a new thread, or where an incoming message moves an existing one. */
  spam?: boolean;
};

const asList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export async function createThread(payload: Payload, u: ThreadUpdate): Promise<MailThread> {
  const folder: MailFolder = u.spam ? "spam" : u.direction === "out" ? "sent" : "inbox";
  return payload.create({
    collection: "mail-threads",
    overrideAccess: true,
    data: {
      owner: u.owner,
      subject: u.subject,
      normalizedSubject: normalizeSubject(u.subject),
      participants: [...new Set(u.participants)],
      snippet: u.snippet,
      lastMessageAt: u.at.toISOString(),
      messageCount: 0,
      unreadCount: 0,
      folder,
      hasSent: u.direction === "out",
      hasAttachments: u.hasAttachments,
    },
  });
}

/** Applies a new message to its thread and recounts. Call after the message is saved. */
export async function touchThread(payload: Payload, thread: MailThread, u: ThreadUpdate): Promise<void> {
  const [all, unread] = await Promise.all([
    payload.count({ collection: "mail-messages", overrideAccess: true, where: { thread: { equals: thread.id } } }),
    payload.count({
      collection: "mail-messages",
      overrideAccess: true,
      where: { and: [{ thread: { equals: thread.id } }, { read: { equals: false } }] },
    }),
  ]);
  const last = thread.lastMessageAt ? new Date(thread.lastMessageAt) : new Date(0);
  const newer = u.at >= last;
  await payload.update({
    collection: "mail-threads",
    id: thread.id,
    overrideAccess: true,
    data: {
      messageCount: all.totalDocs,
      unreadCount: unread.totalDocs,
      participants: [...new Set([...asList(thread.participants), ...u.participants])],
      hasAttachments: Boolean(thread.hasAttachments) || u.hasAttachments,
      hasSent: Boolean(thread.hasSent) || u.direction === "out",
      ...(newer ? { lastMessageAt: u.at.toISOString(), snippet: u.snippet } : {}),
      ...(u.direction === "in" ? { folder: folderAfterIncoming(thread.folder, Boolean(u.spam)) } : {}),
    },
  });
}

/** Recounts unread messages after messages are marked read or unread. */
export async function recountUnread(payload: Payload, threadId: number): Promise<number> {
  const unread = await payload.count({
    collection: "mail-messages",
    overrideAccess: true,
    where: { and: [{ thread: { equals: threadId } }, { read: { equals: false } }] },
  });
  await payload.update({
    collection: "mail-threads",
    id: threadId,
    overrideAccess: true,
    data: { unreadCount: unread.totalDocs },
  });
  return unread.totalDocs;
}
