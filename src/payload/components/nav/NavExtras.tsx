import type { ServerProps } from "payload";
import { hasRole } from "../../roles";
import { NavLink } from "./NavLink";

/** Shortcuts outside Payload's collections: the finance overview and Webmail, by role. */
export function NavExtras({ user }: ServerProps) {
  const finance = hasRole(user as never, "finance");
  const mail = hasRole(user as never, "mail");
  if (!finance && !mail) return null;
  return (
    <div className="nav-group ck-nav-extra">
      <span className="ck-nav-extra__label">Tools</span>
      {finance && (
        <NavLink id="nav-finance" href="/admin/finance">
          Finance overview
        </NavLink>
      )}
      {mail && (
        <NavLink
          id="nav-webmail"
          href="/webmail"
          after={
            <span className="ck-nav-extra__ext" aria-hidden="true">
              ↗
            </span>
          }
        >
          Webmail
        </NavLink>
      )}
    </div>
  );
}
