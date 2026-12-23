"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * A sidebar row for links Payload does not draw itself, marked current the
 * way Payload marks its own (a div with an indicator), so they look alike.
 */
export function NavLink({
  id,
  href,
  exact = false,
  children,
  after,
}: {
  id: string;
  href: string;
  /** Current only on this exact path (the dashboard), not on paths below it. */
  exact?: boolean;
  children: ReactNode;
  after?: ReactNode;
}) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const current = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const label = (
    <>
      {current && <span className="nav__link-indicator" />}
      <span className="nav__link-label">{children}</span>
      {after}
    </>
  );
  return current ? (
    <div id={id} className="nav__link" aria-current="page">
      {label}
    </div>
  ) : (
    <Link id={id} href={href} className="nav__link" prefetch={false}>
      {label}
    </Link>
  );
}
