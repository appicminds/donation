#!/usr/bin/env node
// One-off move off Vercel: copy every file in the private Vercel Blob store to a
// local folder, keeping each file's path, so Payload serves them from disk.
// Safe to run again: files already copied with the same size are skipped.
//
//   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_... node scripts/blob-export.mjs /app/media
//
// Run it inside the app container on the server (the media volume is mounted at
// /app/media). The token is only needed for this run: do NOT leave
// BLOB_READ_WRITE_TOKEN in the app's environment, or the app keeps using Blob.
import { createWriteStream } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { get, list } from "@vercel/blob";

const token = process.env.BLOB_READ_WRITE_TOKEN;
const outDir = path.resolve(process.argv[2] ?? "media");
if (!token) {
  console.error("Set BLOB_READ_WRITE_TOKEN for this command.");
  process.exit(1);
}

let copied = 0;
let skipped = 0;
let failed = 0;
let cursor;
do {
  const page = await list({ token, cursor, limit: 1000 });
  for (const blob of page.blobs) {
    const target = path.resolve(outDir, blob.pathname);
    if (!target.startsWith(outDir + path.sep)) {
      console.error(`Skipped unsafe path: ${blob.pathname}`);
      failed++;
      continue;
    }
    const existing = await stat(target).catch(() => null);
    if (existing && existing.size === blob.size) {
      skipped++;
      continue;
    }
    try {
      const result = await get(blob.pathname, { access: "private", token, useCache: false });
      if (!result?.stream) throw new Error("not found");
      await mkdir(path.dirname(target), { recursive: true });
      await pipeline(Readable.fromWeb(result.stream), createWriteStream(target));
      copied++;
      console.log(`copied ${blob.pathname} (${blob.size} bytes)`);
    } catch (error) {
      failed++;
      console.error(`FAILED ${blob.pathname}: ${error.message}`);
    }
  }
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);

console.log(`\nDone: ${copied} copied, ${skipped} already there, ${failed} failed. Folder: ${outDir}`);
process.exit(failed ? 1 : 0);
