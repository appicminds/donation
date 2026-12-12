import "server-only";
import { headers } from "next/headers";
import { connection } from "next/server";
import type { Payload } from "payload";
import { totpAccess } from "payload-totp";
import { hasDatabase, payloadClient } from "@/lib/cms";
import type { User } from "@/payload-types";
import { hasRole } from "@/payload/roles";

export type MailSession =
  | { ok: true; payload: Payload; user: User }
  | { ok: false; reason: "not-configured" | "signed-out" | "needs-2fa" | "no-role" };

/**
 * The signed-in staff member for /webmail: same login and 2-step verification as
 * /admin, plus the Mail role. Every page, action and download calls this.
 */
export async function getMailSession(): Promise<MailSession> {
  await connection(); // per-request, personal: never prerendered
  if (!hasDatabase()) return { ok: false, reason: "not-configured" };
  const payload = await payloadClient();
  const { user } = await payload.auth({ headers: await headers() });
  if (!user || user.collection !== "users") return { ok: false, reason: "signed-out" };
  const u = user as User & { _strategy?: string };
  if (!hasRole(u, "mail")) return { ok: false, reason: "no-role" };
  const verified = await totpAccess(() => true)({ req: { payload, user: u } } as never);
  if (verified !== true) return { ok: false, reason: "needs-2fa" };
  return { ok: true, payload, user: u };
}

/** For server actions and route handlers: the session or an error. */
export async function requireMailSession(): Promise<{ payload: Payload; user: User }> {
  const s = await getMailSession();
  if (!s.ok) throw new Error("Not signed in to Webmail");
  return s;
}
