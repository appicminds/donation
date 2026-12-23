import Link from "next/link";
import { BrandLogo } from "../BrandLogo";
import { NavLink } from "./NavLink";

/**
 * Top of the admin sidebar: the brand logo with an "Admin" label, then a Dashboard row, so the admin home is one
 * click away from any screen.
 */
export function NavTop() {
  return (
    <div className="ck-nav-top">
      <Link
        href="/admin"
        prefetch={false}
        className="ck-nav-brand"
        aria-label="Comfort Kwaw Memorial Fund admin: dashboard"
      >
        <BrandLogo height={40} />
        <span className="ck-nav-brand__sub">Admin</span>
      </Link>
      <NavLink id="nav-dashboard" href="/admin" exact>
        Dashboard
      </NavLink>
    </div>
  );
}
