import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Attachment bytes live on disk, outside /app/media (which Payload serves publicly).
 * In production MAIL_FILES_DIR is a persistent volume, e.g. /app/mail-files.
 */
export const mailFilesDir = () => path.resolve(process.env.MAIL_FILES_DIR || "mail-files");

/** Per-file and per-message limits for attachments. */
export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;
export const MAX_MESSAGE_ATTACHMENT_BYTES = 35 * 1024 * 1024;

const KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function fileFor(key: string): string {
  // Keys are always our own UUIDs; anything else could escape the directory.
  if (!KEY.test(key)) throw new Error("Invalid attachment key");
  return path.join(mailFilesDir(), key.slice(0, 2), key);
}

export async function saveMailFile(bytes: Uint8Array): Promise<string> {
  const key = randomUUID();
  const file = fileFor(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes, { mode: 0o600 });
  return key;
}

export const readMailFile = (key: string) => readFile(fileFor(key));
export const deleteMailFile = (key: string) => rm(fileFor(key), { force: true });
