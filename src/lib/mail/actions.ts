"use server";

import { revalidatePath } from "next/cache";
import type { MailThread } from "@/payload-types";
import { MAIL_FOLDERS, type MailFolder } from "@/payload/collections/Mail";
import { deleteMailFile } from "./files";
import { knownContacts, unreadCounts } from "./queries";
import { requireMailSession } from "./session";
import { recountUnread } from "./threads";

/** Server actions behind /webmail. Each one re-checks the session and only touches the caller's own mail. */

const cleanIds = (ids: unknown): number[] =>
  Array.isArray(ids)
    ? ids
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0)
        .slice(0, 500)
    : [];

async function ownThreads(
  ids: number[],
): Promise<{ threads: MailThread[]; s: Awaited<ReturnType<typeof requireMailSession>> }> {
  const s = await requireMailSession();
  if (!ids.length) return { threads: [], s };
  const res = await s.payload.find({
    collection: "mail-threads",
    overrideAccess: true,
    depth: 0,
    pagination: false,
    where: { and: [{ owner: { equals: s.user.id } }, { id: { in: ids } }] },
  });
  return { threads: res.docs, s };
}

const done = () => revalidatePath("/webmail", "layout");

export async function moveThreads(ids: number[], folder: MailFolder): Promise<void> {
  if (!MAIL_FOLDERS.includes(folder) || folder === "sent" || folder === "drafts") throw new Error("Invalid folder");
  const { threads, s } = await ownThreads(cleanIds(ids));
  for (const t of threads) {
    await s.payload.update({ collection: "mail-threads", id: t.id, overrideAccess: true, data: { folder } });
  }
  done();
}

export async function setRead(ids: number[], read: boolean): Promise<void> {
  const { threads, s } = await ownThreads(cleanIds(ids));
  for (const t of threads) {
    await s.payload.update({
      collection: "mail-messages",
      overrideAccess: true,
      where: { and: [{ owner: { equals: s.user.id } }, { thread: { equals: t.id } }] },
      data: { read },
    });
    await recountUnread(s.payload, t.id);
  }
  done();
}

export async function setStarred(ids: number[], starred: boolean): Promise<void> {
  const { threads, s } = await ownThreads(cleanIds(ids));
  for (const t of threads) {
    await s.payload.update({ collection: "mail-threads", id: t.id, overrideAccess: true, data: { starred } });
  }
  done();
}

/** Permanently deletes threads that are already in Trash or Spam, with their attachment files. */
export async function deleteForever(ids: number[]): Promise<void> {
  const { threads, s } = await ownThreads(cleanIds(ids));
  for (const t of threads.filter((x) => x.folder === "trash" || x.folder === "spam")) {
    const own = { owner: { equals: s.user.id } };
    const files = await s.payload.find({
      collection: "mail-attachments",
      overrideAccess: true,
      depth: 0,
      pagination: false,
      where: { and: [own, { "message.thread": { equals: t.id } }] },
    });
    for (const f of files.docs) {
      await deleteMailFile(f.storageKey).catch(() => {});
      await s.payload.delete({ collection: "mail-attachments", id: f.id, overrideAccess: true });
    }
    await s.payload.delete({
      collection: "mail-messages",
      overrideAccess: true,
      where: { and: [own, { thread: { equals: t.id } }] },
    });
    await s.payload.delete({ collection: "mail-threads", id: t.id, overrideAccess: true });
  }
  done();
}

export async function getCounts() {
  const s = await requireMailSession();
  return unreadCounts(s.payload, s.user);
}

export async function getContacts(): Promise<string[]> {
  const s = await requireMailSession();
  return knownContacts(s.payload, s.user);
}

export type SettingsState = { ok?: boolean; error?: string };

export async function saveSettings(_prev: SettingsState, form: FormData): Promise<SettingsState> {
  const s = await requireMailSession();
  const displayName = String(form.get("displayName") ?? "")
    .trim()
    .slice(0, 100);
  const signature = String(form.get("signature") ?? "").slice(0, 2000);
  await s.payload.update({
    collection: "users",
    id: s.user.id,
    overrideAccess: true,
    data: { mailbox: { ...s.user.mailbox, displayName: displayName || null, signature: signature || null } },
  });
  done();
  return { ok: true };
}
