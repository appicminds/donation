import { connection } from "next/server";
import { hasDatabase, payloadClient } from "@/lib/cms";
import { revalidateCms } from "@/payload/revalidate";

/** Whether this server process has replaced the pages it was built with. */
let refreshed = false;

/**
 * Uptime check (M6). Reports whether the app and database respond, without
 * revealing configuration or secrets. Point an uptime monitor at /api/health.
 *
 * The image is built without a database, so its pages start from the built-in
 * copy with every launch switch off (forms closed, Initiatives not found). The
 * first check that reaches the database expires them all. The host sends
 * visitors to a new container only once this check passes, so they never see
 * that copy.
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
