"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { mainNav, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { BrandMark } from "./BrandMark";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const mobileLink = (active: boolean) =>
  cn(
    "flex min-h-12 items-center border-l-2 pl-4 text-base text-white/90 hover:text-white",
    active ? "border-gold font-semibold text-white" : "border-transparent",
  );

type LinkClass = string | ((active: boolean) => string);

function NavLinkWithPath({ href, className, children }: { href: string; className: LinkClass; children: ReactNode }) {
  const active = isActive(usePathname() ?? "/", href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={typeof className === "function" ? className(active) : className}
    >
      {children}
    </Link>
  );
}

/**
 * The current page is URL data: on pages whose address has variable parts
 * (an initiative, a project) it is only known per request, so each link reads
 * it inside its own Suspense boundary. The fallback is the same link, not
 * marked current. Only the links wait; the header and its menu state don't.
 */
function NavLink(props: { href: string; className: LinkClass; children: ReactNode }) {
  const { href, className, children } = props;
  return (
    <Suspense
      fallback={
        <Link href={href} className={typeof className === "function" ? className(false) : className}>
          {children}
        </Link>
      }
    >
      <NavLinkWithPath {...props} />
    </Suspense>
  );
}

/** Closes the mobile menu after navigation. */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onNavigate();
  }, [pathname, onNavigate]);
  return null;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 print:hidden border-b border-white/10 bg-plum/90 backdrop-blur-md">
      <Suspense fallback={null}>
        <CloseOnNavigate onNavigate={close} />
      </Suspense>
      <div className="mx-auto flex max-w-site items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8">
        <BrandMark />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className={(active) =>
                    cn(
                      "relative py-2 text-sm font-medium text-white/85 transition-colors hover:text-white",
                      "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold after:transition-transform",
                      active ? "text-white after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-50",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* PRD addendum A1-17: donor sign-in from every page. */}
          <NavLink
            href="/account"
            className="hidden min-h-11 items-center rounded-full px-4 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
          >
            Donor login
          </NavLink>
          <div className="hidden md:block">
            <ButtonLink href={site.primaryCta.href} variant="outline-light" className="px-4">
              {site.primaryCta.label}
            </ButtonLink>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav id={menuId} aria-label="Main" hidden={!open} className="border-t border-white/10 bg-plum lg:hidden">
        <ul className="mx-auto flex max-w-site flex-col px-4 py-3 sm:px-6">
          {mainNav.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} className={mobileLink}>
                {item.label}
              </NavLink>
            </li>
          ))}
          <li className="md:hidden">
            <NavLink href="/account" className={mobileLink}>
              Donor login
            </NavLink>
          </li>
          <li className="pt-3 pb-1 md:hidden">
            <ButtonLink href={site.primaryCta.href} className="w-full" arrow>
              {site.primaryCta.label}
            </ButtonLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
