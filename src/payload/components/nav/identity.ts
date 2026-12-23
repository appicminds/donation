import { ROLES, type Role } from "../../roles";

type StaffUser = { name?: string | null; email?: string; roles?: string[] | null } | null | undefined;

/** Name, initials and main role for the signed-in staff member, for the sidebar and top bar. */
export function staffIdentity(user: unknown) {
  const u = user as StaffUser;
  if (!u?.email) return null;
  const name = u.name?.trim() || u.email.split("@")[0]!;
  const initials = name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  const roles = (u.roles ?? []).filter((r): r is Role => r in ROLES);
  const role = roles.includes("super_admin")
    ? ROLES.super_admin
    : roles.length
      ? ROLES[roles[0]!] + (roles.length > 1 ? ` +${roles.length - 1}` : "")
      : "Staff";
  return { name, initials, role, email: u.email };
}
