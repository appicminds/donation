import "server-only";
import type { Payload, Where } from "payload";
import type { MailAttachment, MailMessage, MailThread, User } from "@/payload-types";
import { parseSearch } from "./address";

export const VIEWS = ["inbox", "starred", "sent", "archive", "spam", "trash", "search"] as const;
export type MailView = (typeof VIEWS)[number];
export const isView = (v: string): v is MailView => (VIEWS as readonly string[]).includes(v);

export const PAGE_SIZE = 50;

export type ThreadRow = {
  id: number;
  subject: string;
  snippet: string;
  people: string;
  count: number;
  unread: boolean;
  starred: boolean;
  hasAttachments: boolean;
  folder: MailThread["folder"];
  lastMessageAt: string | null;
};

const own = (user: User, ...rest: Where[]): Where => ({ and: [{ owner: { equals: user.id } }, ...rest] });

function viewWhere(view: MailView): Where[] {
  switch (view) {
    case "inbox":
      return [{ folder: { equals: "inbox" } }];
    case "starred":
      return [{ starred: { equals: true } }, { folder: { not_in: ["trash", "spam"] } }];
    case "sent":
      return [{ hasSent: { equals: true } }, { folder: { not_in: ["trash", "spam"] } }];
    case "archive":
      return [{ folder: { equals: "archive" } }];
    case "spam":
      return [{ folder: { equals: "spam" } }];
    case "trash":
      return [{ folder: { equals: "trash" } }];
    case "search":
      return [{ folder: { not_in: ["trash", "spam"] } }];
  }
}

/** Thread ids matching a Gmail-style search, from the messages' fields. */
async function searchThreadIds(payload: Payload, user: User, q: string): Promise<{ ids: number[]; extra: Where[] }> {
  const s = parseSearch(q);
  const extra: Where[] = [];
  if (s.unread) extra.push({ unreadCount: { greater_than: 0 } });
  if (s.starred) extra.push({ starred: { equals: true } });
  if (s.hasAttachment) extra.push({ hasAttachments: { equals: true } });
  if (s.before) extra.push({ lastMessageAt: { less_than: s.before.toISOString() } });
  if (s.after) extra.push({ lastMessageAt: { greater_than_equal: s.after.toISOString() } });

  const msg: Where[] = [];
  if (s.from) msg.push({ or: [{ fromEmail: { like: s.from } }, { fromName: { like: s.from } }] });
  if (s.subject) msg.push({ subject: { like: s.subject } });
  for (const t of s.text) {
    msg.push({
      or: [{ subject: { like: t } }, { text: { like: t } }, { fromEmail: { like: t } }, { fromName: { like: t } }],
    });
  }
  if (!msg.length && !s.to) return { ids: [], extra: extra.length ? extra : [{ id: { equals: -1 } }] };

  const found = await payload.find({
    collection: "mail-messages",
    overrideAccess: true,
    depth: 0,
    limit: 1000,
    sort: "-sentAt",
    select: { thread: true, to: true, cc: true },
    where: own(user, ...msg),
  });
  const docs = s.to
    ? found.docs.filter((m) =>
        JSON.stringify([m.to ?? [], m.cc ?? []])
          .toLowerCase()
          .includes(s.to!),
      )
    : found.docs;
  const ids = [...new Set(docs.map((m) => (typeof m.thread === "object" ? m.thread.id : m.thread)))];
  return { ids: ids.length ? ids : [-1], extra };
}

export async function listThreads(
  payload: Payload,
  user: User,
  view: MailView,
  opts: { page?: number; q?: string } = {},
): Promise<{ rows: ThreadRow[]; total: number; page: number; pages: number }> {
  const where: Where[] = viewWhere(view);
  if (view === "search") {
    const { ids, extra } = await searchThreadIds(payload, user, opts.q ?? "");
    if (ids.length) where.push({ id: { in: ids } });
    where.push(...extra);
  }
  const page = Math.max(1, opts.page ?? 1);
  const res = await payload.find({
    collection: "mail-threads",
    overrideAccess: true,
    depth: 0,
    limit: PAGE_SIZE,
    page,
    sort: "-lastMessageAt",
    where: own(user, ...where),
  });
  const ids = res.docs.map((t) => t.id);
  const msgs = ids.length
    ? await payload.find({
        collection: "mail-messages",
        overrideAccess: true,
        depth: 0,
        pagination: false,
        sort: "sentAt",
        select: { thread: true, direction: true, fromName: true, fromEmail: true, to: true, read: true },
        where: own(user, { thread: { in: ids } }),
      })
    : { docs: [] };

  const byThread = new Map<number, Lite[]>();
  for (const m of msgs.docs) {
    const t = typeof m.thread === "object" ? m.thread.id : m.thread;
    byThread.set(t, [...(byThread.get(t) ?? []), m]);
  }

  const rows = res.docs.map((t) => {
    const ms = byThread.get(t.id) ?? [];
    return {
      id: t.id,
      subject: t.subject || "(no subject)",
      snippet: t.snippet ?? "",
      people: peopleLabel(ms, view),
      count: t.messageCount ?? ms.length,
      unread: (t.unreadCount ?? 0) > 0,
      starred: Boolean(t.starred),
      hasAttachments: Boolean(t.hasAttachments),
      folder: t.folder,
      lastMessageAt: t.lastMessageAt ?? null,
    };
  });
  return { rows, total: res.totalDocs, page: res.page ?? page, pages: res.totalPages };
}

const firstName = (name: string | null | undefined, email: string) =>
  (name?.trim().split(/\s+/)[0] || email.split("@")[0]).replace(/^"|"$/g, "");

type Lite = Pick<MailMessage, "direction" | "fromName" | "fromEmail" | "to">;

/** "Ama, me" like Gmail; in Sent, "To: Ama". */
function peopleLabel(ms: Lite[], view: MailView): string {
  if (view === "sent" && ms.every((m) => m.direction === "out")) {
    const to = (ms[0]?.to as { name?: string; email: string }[] | null) ?? [];
    return `To: ${to.map((a) => firstName(a.name, a.email)).join(", ") || "(nobody)"}`;
  }
  const names: string[] = [];
  for (const m of ms) {
    const n = m.direction === "out" ? "me" : firstName(m.fromName, m.fromEmail ?? "");
    if (!names.includes(n)) names.push(n);
  }
  return names.slice(-3).join(", ") || "(unknown)";
}

export async function unreadCounts(payload: Payload, user: User): Promise<{ inbox: number; spam: number }> {
  const [inbox, spam] = await Promise.all(
    (["inbox", "spam"] as const).map((folder) =>
      payload.count({
        collection: "mail-threads",
        overrideAccess: true,
        where: own(user, { folder: { equals: folder } }, { unreadCount: { greater_than: 0 } }),
      }),
    ),
  );
  return { inbox: inbox.totalDocs, spam: spam.totalDocs };
}

export type ThreadView = {
  thread: MailThread;
  messages: (MailMessage & { files: MailAttachment[] })[];
};

export async function getThread(payload: Payload, user: User, id: number): Promise<ThreadView | null> {
  const found = await payload.find({
    collection: "mail-threads",
    overrideAccess: true,
    depth: 0,
    limit: 1,
    where: own(user, { id: { equals: id } }),
  });
  const thread = found.docs[0];
  if (!thread) return null;
  const [messages, files] = await Promise.all([
    payload.find({
      collection: "mail-messages",
      overrideAccess: true,
      depth: 0,
      pagination: false,
      sort: "sentAt",
      where: own(user, { thread: { equals: id } }),
    }),
    payload.find({
      collection: "mail-attachments",
      overrideAccess: true,
      depth: 0,
      pagination: false,
      where: own(user, { "message.thread": { equals: id } }),
    }),
  ]);
  return {
    thread,
    messages: messages.docs.map((m) => ({
      ...m,
      files: files.docs.filter((f) => (typeof f.message === "object" ? f.message?.id : f.message) === m.id),
    })),
  };
}

/** Addresses this mailbox has written to or heard from, for To: suggestions. */
export async function knownContacts(payload: Payload, user: User): Promise<string[]> {
  const res = await payload.find({
    collection: "mail-messages",
    overrideAccess: true,
    depth: 0,
    limit: 400,
    sort: "-sentAt",
    select: { direction: true, fromName: true, fromEmail: true, to: true, cc: true },
    where: own(user),
  });
  const seen = new Map<string, string>();
  const add = (email?: string | null, name?: string | null) => {
    if (!email) return;
    const e = email.toLowerCase();
    if (!seen.has(e)) seen.set(e, name ? `${name} <${e}>` : e);
  };
  for (const m of res.docs) {
    if (m.direction === "in") add(m.fromEmail, m.fromName);
    for (const a of [
      ...((m.to as { name?: string; email: string }[]) ?? []),
      ...((m.cc as { name?: string; email: string }[]) ?? []),
    ])
      add(a.email, a.name);
  }
  return [...seen.values()].slice(0, 300);
}
