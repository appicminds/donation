import { connection } from "next/server";
import { publishBuildAssets } from "@/lib/buildAssets";
import { hasDatabase, payloadClient } from "@/lib/cms";
import { revalidateCms } from "@/payload/revalidate";

/** Whether this server process has replaced the pages it was built with. */
let refreshed = false;
/** Shares this build's files with the container it replaces. Started once; retried by the next check if it fails. */
let publishing: Promise<void> | null = null;

/**
 * Uptime check (M6). Reports whether the app and database respond, without
 * revealing configuration or secrets. Point an uptime monitor at /api/health.
 *
 * The image is built without a database, so its pages start from the built-in
 * copy with every launch switch off (forms closed, Initiatives not found). The
 * first check that reaches the database expires them all. The host sends
 * visitors to a new container only once this check passes, so they never see
 * that copy. The first check also waits until this build's scripts are in the
 * database, so the old container can serve them while both are running.
 */
export async function GET() {
  await connection(); // always live, never prerendered
  const started = Date.now();
  let database: "up" | "down" | "not-configured" = "not-configured";
  if (hasDatabase()) {
    try {
      const payload = await payloadClient();
      await payload.count({ collection: "users", overrideAccess: true });
      database = "up";
      if (!refreshed) {
        revalidateCms();
        refreshed = true;
      }
      if (process.env.NODE_ENV === "production" && !process.env.VERCEL) {
        publishing ??= publishBuildAssets(payload).catch((err) => {
          // Worth a log line, not an outage: the site itself works without the shared copy.
          console.error("build-assets: publishing failed", err);
          publishing = null;
        });
        await publishing;
      }
    } catch {
      database = "down";
    }
  }
  const ok = database !== "down";
  return Response.json(
    { ok, database, ms: Date.now() - started },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
