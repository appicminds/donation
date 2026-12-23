import Link from "next/link";
import type { ServerProps } from "payload";
import { staffIdentity } from "./identity";

/** Who is signed in, above the sidebar's log-out control. */
export function NavUser({ user }: ServerProps) {
  const me = staffIdentity(user);
  if (!me) return null;
  return (
    <Link href="/admin/account" prefetch={false} className="ck-nav-user" title={me.email}>
      <span className="ck-nav-user__avatar" aria-hidden="true">
        {me.initials}
      </span>
      <span className="ck-nav-user__text">
        <span className="ck-nav-user__name">{me.name}</span>
        <span className="ck-nav-user__role">{me.role}</span>
      </span>
    </Link>
  );
}
