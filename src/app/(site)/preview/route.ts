import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { payloadClient } from "@/lib/cms";
import { PREVIEW_PATHS, type PreviewPath } from "@/lib/preview";
import { hasRole } from "@/payload/roles";

/**
 * Entry point for Payload Live Preview and the admin's Preview button. Turns
 * on Draft Mode for a signed-in editor or publisher who has passed two-factor
 * verification, then opens the page. Draft Mode makes the CMS reads return the
 * latest draft and skip the public cache for this browser only.
 */
export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("path") ?? "";
  // Allowlist, not the raw parameter: no open redirect.
  if (!(PREVIEW_PATHS as readonly string[]).includes(path)) {
    return new Response("Unknown preview page", { status: 400 });
  }

  const payload = await payloadClient();
  const { user } = await payload.auth({ headers: request.headers });
  // The TOTP plugin marks a session that passed two-factor verification this way.
  const verified = (user as { _strategy?: string } | null)?._strategy === "totp";
  if (!user || !verified || !hasRole(user, "editor", "publisher")) {
    return new Response("Sign in to the admin (with your two-factor code) to preview drafts.", { status: 401 });
  }

  (await draftMode()).enable();
  redirect(path as PreviewPath);
}
