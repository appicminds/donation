import Link from "next/link";
import type { ServerProps } from "payload";
import { ROLES, type Role } from "../../roles";

/** Who is signed in, above the sidebar's log-out control. */
export function NavUser({ user }: ServerProps) {
  const u = user as { name?: string | null; email?: string; roles?: string[] | null } | null;
  if (!u?.email) return null;
  const name = u.name?.trim() || u.email.split("@")[0];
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
  return (
    <Link href="/admin/account" prefetch={false} className="ck-nav-user" title={u.email}>
      <span className="ck-nav-user__avatar" aria-hidden="true">
        {initials}
      </span>
      <span className="ck-nav-user__text">
        <span className="ck-nav-user__name">{name}</span>
        <span className="ck-nav-user__role">{role}</span>
      </span>
    </Link>
  );
}
