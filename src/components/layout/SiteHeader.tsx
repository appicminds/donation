"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { accountLink, mainNav, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { SignInDialog } from "@/components/forms/SignInDialog";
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

type ByActive<T> = T | ((active: boolean) => T);
type NavLinkProps = {
  href: string;
  className: ByActive<string>;
  children: ByActive<ReactNode>;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};
const resolve = <T,>(value: ByActive<T>, active: boolean) =>
  typeof value === "function" ? (value as (active: boolean) => T)(active) : value;

function NavLinkWithPath({ href, className, children, onClick }: NavLinkProps) {
  const active = isActive(usePathname() ?? "/", href);
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={resolve(className, active)}
    >
      {resolve(children, active)}
    </Link>
  );
}

/**
 * The current page is URL data: on pages whose address has variable parts
 * (an initiative, a project) it is only known per request, so each link reads
 * it inside its own Suspense boundary. The fallback is the same link, not
 * marked current. Only the links wait; the header and its menu state don't.
 */
function NavLink(props: NavLinkProps) {
  const { href, className, children, onClick } = props;
  return (
    <Suspense
      fallback={
        <Link href={href} onClick={onClick} className={resolve(className, false)}>
          {resolve(children, false)}
        </Link>
      }
    >
      <NavLinkWithPath {...props} />
    </Suspense>
  );
}

/** Closes the mobile menu and the sign-in pop-up after navigation. */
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
  const router = useRouter();
  const signInRef = useRef<HTMLDialogElement>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const onSignInClosed = useCallback(() => setSignInOpen(false), []);
  const close = useCallback(() => {
    setOpen(false);
    signInRef.current?.close();
  }, []);

  // "Contributor sign-in" opens a pop-up. It stays a real link: new tabs, the account
  // pages themselves, and contributors who are already signed in go to /account.
  const openSignIn = async (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || isActive(window.location.pathname, accountLink.href))
      return;
    // Turnstile's widget only appears in forms present when its script loads, so use the page.
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return;
    e.preventDefault();
    const canSignIn = await fetch("/api/donor-session")
      .then((r) => r.json())
      .then((d: { canSignIn?: boolean }) => d.canSignIn === true)
      .catch(() => false);
    if (!canSignIn) return router.push(accountLink.href);
    setSignInOpen(true);
    if (!signInRef.current?.open) signInRef.current?.showModal();
  };
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !signInRef.current?.open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    // Figma: the header sits on the hero's glow and light rays; the hero continues them below.
    <header className="sticky top-0 z-50 bg-glow rays [--rays-size:auto_1056px] print:hidden">
      <Suspense fallback={null}>
        <CloseOnNavigate onNavigate={close} />
      </Suspense>
      <div className="relative border-b border-cream/16">
        <div className="mx-auto flex max-w-figma items-center justify-between gap-6 px-4 py-[18px] sm:px-6 lg:px-10">
          <BrandMark onClick={() => setOpen(false)} />

          <div className="flex items-center gap-5">
            {/* PRD addendum A1-17: contributor sign-in from every page. */}
            <NavLink
              href={accountLink.href}
              onClick={openSignIn}
              className="hidden py-2.5 text-[15px] leading-[1.2] font-medium text-white transition-colors hover:text-gold md:inline-flex"
            >
              {accountLink.label}
            </NavLink>
            <div className="hidden md:block">
              <ButtonLink href={site.primaryCta.href} size="sm">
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
      </div>

      <nav aria-label="Main" className="relative hidden border-b border-cream/16 lg:block">
        <ul className="mx-auto flex h-[54px] max-w-figma items-center gap-1 px-6 xl:px-10">
          {mainNav.map((item) => (
            <li key={item.href} className="h-full">
              <NavLink
                href={item.href}
                className={(active) =>
                  cn(
                    "flex h-full items-center border-b px-2 py-2.5 xl:px-4 text-[15px] leading-[1.2] font-medium whitespace-nowrap transition-colors",
                    active ? "border-gold" : "border-transparent text-cream hover:border-cream/40",
                  )
                }
              >
                {(active) => <span className={active ? "text-gold-deep-gradient" : undefined}>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <nav id={menuId} aria-label="Main" hidden={!open} className="relative border-b border-cream/16 lg:hidden">
        <ul className="mx-auto flex max-w-site flex-col px-4 py-3 sm:px-6">
          {mainNav.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} className={mobileLink}>
                {item.label}
              </NavLink>
            </li>
          ))}
          <li className="md:hidden">
            <NavLink href={accountLink.href} onClick={openSignIn} className={mobileLink}>
              {accountLink.label}
            </NavLink>
          </li>
          <li className="pt-3 pb-1 md:hidden">
            <ButtonLink href={site.primaryCta.href} className="w-full">
              {site.primaryCta.label}
            </ButtonLink>
          </li>
        </ul>
      </nav>
      <SignInDialog ref={signInRef} open={signInOpen} onClose={onSignInClosed} />
    </header>
  );
}
