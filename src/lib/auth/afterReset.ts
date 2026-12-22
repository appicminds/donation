import { isMailOnly } from "@/payload/roles";

/**
 * Where someone goes right after choosing a password from an emailed link.
 * Staff whose only role is Mail go straight to Webmail, where 2-step is optional
 * for them; everyone else (super admins included) goes to the admin, which asks
 * them to set up 2-step.
 *
 * The roles are read from the session token without checking its signature.
 * That is fine: this only picks a page to open. Every page still checks the
 * session itself, and the admin still enforces 2-step. Never use these roles
 * to grant access.
 */
export function afterResetTarget(token: string | undefined | null): "/webmail/inbox" | "/admin" {
  return isMailOnly(rolesFromToken(token)) ? "/webmail/inbox" : "/admin";
}

function rolesFromToken(token: string | undefined | null): string[] {
  const part = token?.split(".")[1];
  if (!part) return [];
  try {
    const json = atob(
      part
        .replace(/-/g, "+")
        .replace(/_/g, "/")
        .padEnd(Math.ceil(part.length / 4) * 4, "="),
    );
    const roles = (JSON.parse(json) as { roles?: unknown }).roles;
    return Array.isArray(roles) ? roles.filter((r): r is string => typeof r === "string") : [];
  } catch {
    return [];
  }
}
