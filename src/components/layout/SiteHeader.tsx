"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { accountLink, mainNav, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { BrandMark } from "./BrandMark";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu after navigation.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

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
    <header className="sticky top-0 z-50 border-b border-white/10 bg-royal/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-site items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
        <BrandMark />

        <div className="flex items-center gap-2">
          {/* PRD addendum A1-17: contributor sign-in from every page. */}
          <Link
            href={accountLink.href}
            aria-current={isActive(pathname, accountLink.href) ? "page" : undefined}
            className="hidden min-h-11 items-center rounded-full px-4 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
          >
            {accountLink.label}
          </Link>
          <div className="hidden md:block">
            <ButtonLink href={site.primaryCta.href} className="px-6">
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

      <nav aria-label="Main" className="hidden border-t border-white/10 lg:block">
        {/* Eight sections don't fit beside the brand and buttons, so desktop gets its own row. */}
        <ul className="mx-auto flex max-w-site items-center justify-between px-4 sm:px-6 lg:px-4">
          {mainNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-14 items-center px-3 text-[0.95rem] font-medium whitespace-nowrap transition-colors xl:px-4",
                    "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-gold-strong after:transition-transform",
                    active
                      ? "text-gold-light after:scale-x-100"
                      : "text-white/90 after:scale-x-0 hover:text-white hover:after:scale-x-50",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav id={menuId} aria-label="Main" hidden={!open} className="border-t border-white/10 bg-royal lg:hidden">
        <ul className="mx-auto flex max-w-site flex-col px-4 py-3 sm:px-6">
          {mainNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center border-l-2 pl-4 text-base text-white/90 hover:text-white",
                    active ? "border-gold font-semibold text-white" : "border-transparent",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li className="md:hidden">
            <Link
              href={accountLink.href}
              aria-current={isActive(pathname, accountLink.href) ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center border-l-2 pl-4 text-base text-white/90 hover:text-white",
                isActive(pathname, accountLink.href) ? "border-gold font-semibold text-white" : "border-transparent",
              )}
            >
              {accountLink.label}
            </Link>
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
