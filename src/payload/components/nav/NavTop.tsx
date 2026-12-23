import Link from "next/link";
import { NavLink } from "./NavLink";

/**
 * Top of the admin sidebar: the site's lockup (flower, "Comfort Kwaw", gold
 * italic "Memorial Fund"), then a Dashboard row, so the admin home is one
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
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 30px SVG; no optimisation needed */}
        <img src="/images/figma/logo-icon.svg" alt="" width={30} height={30} className="ck-nav-brand__icon" />
        <span className="ck-nav-brand__text">
          <span className="ck-nav-brand__name">
            Comfort Kwaw <em>Memorial Fund</em>
          </span>
          <span className="ck-nav-brand__sub">Admin</span>
        </span>
      </Link>
      <NavLink id="nav-dashboard" href="/admin" exact>
        Dashboard
      </NavLink>
    </div>
  );
}
