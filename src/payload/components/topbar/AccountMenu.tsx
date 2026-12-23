import type { ServerProps } from "payload";
import { staffIdentity } from "../nav/identity";
import { AccountMenuClient } from "./AccountMenuClient";

/** Top bar, far right: the person's initials, opening Settings and Log out. */
export function AccountMenu({ user }: ServerProps) {
  const me = staffIdentity(user);
  if (!me) return null;
  return <AccountMenuClient {...me} />;
}
