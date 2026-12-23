import type { ServerProps } from "payload";
import { staffIdentity } from "./nav/identity";

/**
 * Top-bar avatar: the signed-in person's initials (Payload wraps it in the
 * link to their account). No Gravatar: that would send email hashes to a
 * third party, and the CSP blocks it anyway.
 */
export function AdminAvatar({ user }: ServerProps) {
  const me = staffIdentity(user);
  return (
    <span className="ck-avatar" title={me ? `${me.name} · ${me.role}` : undefined}>
      {me?.initials ?? "?"}
    </span>
  );
}
