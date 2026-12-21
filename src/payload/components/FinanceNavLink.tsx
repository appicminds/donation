import Link from "next/link";
import type { ServerProps } from "payload";
import { hasRole } from "../roles";
import { Icon } from "./icons";

/** Sidebar link to the finance overview, shown to finance staff only. */
export function FinanceNavLink({ user }: ServerProps) {
  if (!hasRole(user as never, "finance")) return null;
  return (
    <div className="ck-nav-extra">
      <span className="ck-nav-extra__label">Reports</span>
      <Link href="/admin/finance" className="nav__link ck-nav-extra__link">
        <Icon name="chart" size={16} />
        <span>Finance overview</span>
      </Link>
    </div>
  );
}
