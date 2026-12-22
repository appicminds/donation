import Link from "next/link";
import type { ServerProps } from "payload";
import { hasRole } from "../roles";

/** Sidebar link to /webmail, shown to staff with the Mail role. */
export function WebmailNavLink({ user }: ServerProps) {
  if (!hasRole(user as never, "mail")) return null;
  return (
    <Link
      href="/webmail"
      prefetch={false}
      className="nav__link"
      style={{ display: "block", padding: "4px 0", fontWeight: 600 }}
    >
      Open Webmail
    </Link>
  );
}
