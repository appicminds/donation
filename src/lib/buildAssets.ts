import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Pool } from "pg";
import type { Payload } from "payload";

/**
 * Scripts, styles and fonts of recent builds, shared through the database.
 *
 * During an update the host runs the old and the new container side by side,
 * and a page from one can ask the other for its files. Next.js only serves the
 * files of its own build, so next.config.ts sends anything it lacks to
 * /api/build-assets, which looks here. This also covers visitors whose page
 * was open since before the update.
 */
const TYPES: Record<string, string> = {
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

export const assetType = (file: string): string | null => TYPES[path.posix.extname(file).toLowerCase()] ?? null;

/** How long a replaced build's files are kept. */
const KEEP = "7 days";

const poolOf = (payload: Payload) => (payload.db as unknown as { pool: Pool }).pool;

/** Saves this build's files, and drops those of builds replaced more than a week ago. */
export async function publishBuildAssets(payload: Payload, dir = path.join(process.cwd(), ".next", "static")) {
  const pool = poolOf(payload);
  const entries = await readdir(/* turbopackIgnore: true */ dir, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && assetType(e.name))
    .map((e) => {
      const full = path.join(/* turbopackIgnore: true */ e.parentPath, e.name);
      return { full, name: path.relative(dir, full).split(path.sep).join("/") };
    });
  const names = files.map((f) => f.name);

  // File names carry a hash of the contents, so one already stored never needs sending again.
  const { rows } = await pool.query<{ path: string }>(`select path from build_assets where path = any($1)`, [names]);
  const stored = new Set(rows.map((r) => r.path));
  const missing = files.filter((f) => !stored.has(f.name));
  for (let i = 0; i < missing.length; i += 20) {
    const batch = missing.slice(i, i + 20);
    const contents = await Promise.all(batch.map((f) => readFile(/* turbopackIgnore: true */ f.full)));
    await pool.query(
      `insert into build_assets (path, content) select * from unnest($1::text[], $2::bytea[]) on conflict do nothing`,
      [batch.map((f) => f.name), contents],
    );
  }

  await pool.query(
    `update build_assets set retired_at = case when path = any($1) then null else now() end
      where (path = any($1)) = (retired_at is not null)`,
    [names],
  );
  await pool.query(`delete from build_assets where retired_at < now() - $1::interval`, [KEEP]);
}

export async function findBuildAsset(payload: Payload, file: string): Promise<Buffer | null> {
  const { rows } = await poolOf(payload).query<{ content: Buffer }>(
    `select content from build_assets where path = $1`,
    [file],
  );
  return rows[0]?.content ?? null;
}
