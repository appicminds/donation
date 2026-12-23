"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { ComposeProvider, useCompose } from "./Compose";
import {
  ArchiveIcon,
  CloseIcon,
  InboxIcon,
  KeyboardIcon,
  MenuIcon,
  PencilIcon,
  SearchIcon,
  SendIcon,
  SettingsIcon,
  SpamIcon,
  StarIcon,
  TrashIcon,
} from "./icons";

export type FrameProps = {
  me: { name: string; email: string | null; initial: string };
  counts: { inbox: number; spam: number };
  signature: string;
  warning?: string | null;
  children: ReactNode;
};

const FOLDERS = [
  { view: "inbox", label: "Inbox", Icon: InboxIcon, count: "inbox" },
  { view: "starred", label: "Starred", Icon: StarIcon },
  { view: "sent", label: "Sent", Icon: SendIcon },
  { view: "archive", label: "Archive", Icon: ArchiveIcon },
  { view: "spam", label: "Spam", Icon: SpamIcon, count: "spam" },
  { view: "trash", label: "Trash", Icon: TrashIcon },
] as const;

/** True when the user is typing, so single-key shortcuts stay out of the way. */
export const typing = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return (
    Boolean(t?.closest("input, textarea, select, [contenteditable=true], [contenteditable='']")) ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  );
};

export function MailFrame(props: FrameProps) {
  return (
    <ComposeProvider signature={props.signature}>
      <Frame {...props} />
    </ComposeProvider>
  );
}

function Frame({ me, counts, warning, children }: FrameProps) {
  const [drawer, setDrawer] = useState(false);
  const [help, setHelp] = useState(false);
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  const compose = useCompose();
  const search = useRef<HTMLInputElement>(null);

  // Close the mobile drawer after navigating (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setDrawer(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e)) return;
      if (e.key === "c") {
        e.preventDefault();
        compose.open();
      } else if (e.key === "/") {
        e.preventDefault();
        search.current?.focus();
      } else if (e.key === "?") {
        setHelp(true);
      } else if (e.key === "Escape") {
        setHelp(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compose]);

  return (
    <div className="flex h-dvh flex-col bg-[#f5f7fc] text-[#16164f]">
      <AutoRefresh inbox={counts.inbox} />
      <header className="flex h-16 shrink-0 items-center gap-2 px-2 sm:px-4">
        <button
          type="button"
          aria-label="Main menu"
          onClick={() => setDrawer((d) => !d)}
          className="grid size-12 place-items-center rounded-full hover:bg-[#16164f]/5"
        >
          <MenuIcon className="size-6 text-heading/70" />
        </button>
        <Link
          href="/webmail/inbox"
          className="mr-1 flex shrink-0 items-center gap-2.5 md:mr-4"
          aria-label="Webmail inbox"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand image */}
          <img src="/brand/mark-round.webp" alt="" width={36} height={36} className="size-9 rounded-full md:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand image */}
          <img src="/brand/logo.webp" alt="" width={152} height={36} className="hidden h-9 w-auto md:block" />
          <span className="hidden border-l border-[#16164f]/15 pl-2.5 text-[20px] leading-none text-heading/80 md:block">
            Webmail
          </span>
        </Link>
        <Suspense fallback={<div className="h-12 max-w-3xl flex-1 rounded-full bg-[#e2e6f3]" />}>
          <SearchBox inputRef={search} />
        </Suspense>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            onClick={() => setHelp(true)}
            className="hidden size-10 place-items-center rounded-full hover:bg-[#16164f]/5 sm:grid"
          >
            <KeyboardIcon className="size-6 text-heading/70" />
          </button>
          <Link
            href="/webmail/settings"
            aria-label="Settings"
            title="Settings"
            className="grid size-10 place-items-center rounded-full hover:bg-[#16164f]/5"
          >
            <SettingsIcon className="size-6 text-heading/70" />
          </Link>
          <div className="relative">
            <button
              type="button"
              aria-label={`Account: ${me.name}`}
              aria-expanded={menu}
              onClick={() => setMenu((m) => !m)}
              className="ml-1 grid size-9 place-items-center rounded-full bg-violet text-sm font-semibold text-white ring-offset-2 hover:ring-4 hover:ring-[#16164f]/5"
            >
              {me.initial}
            </button>
            {menu && (
              <div className="absolute right-0 top-12 z-40 w-72 rounded-2xl bg-white p-5 text-center shadow-xl">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-violet text-2xl font-semibold text-white">
                  {me.initial}
                </div>
                <p className="mt-3 font-medium">{me.name}</p>
                <p className="text-sm text-heading/70">{me.email ?? "No mailbox address yet"}</p>
                <div className="mt-4 flex flex-col gap-2 text-sm">
                  <Link
                    href="/webmail/settings"
                    className="rounded-full border border-[#16164f]/15 px-4 py-2 hover:bg-[#16164f]/5"
                  >
                    Signature and name
                  </Link>
                  <Link
                    href="/admin"
                    prefetch={false}
                    className="rounded-full border border-[#16164f]/15 px-4 py-2 hover:bg-[#16164f]/5"
                  >
                    Back to admin
                  </Link>
                  <SignOutButton />
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {drawer && <div className="fixed inset-0 z-20 bg-[#16164f]/30 lg:hidden" onClick={() => setDrawer(false)} />}
        <nav
          aria-label="Folders"
          className={`${
            drawer ? "fixed inset-y-0 left-0 z-30 w-64 bg-[#f5f7fc] pt-4 shadow-xl" : "hidden"
          } shrink-0 flex-col pr-3 lg:static lg:flex lg:w-64 lg:shadow-none lg:pt-0 ${drawer ? "flex" : ""}`}
        >
          <div className="px-2 pb-4 lg:pl-2">
            <button
              type="button"
              onClick={() => compose.open()}
              className="flex h-14 items-center gap-3 rounded-2xl bg-[#252580] pl-4 pr-6 text-sm font-medium text-cream shadow-sm transition hover:bg-[#1b1b66] hover:shadow-md focus-visible:outline-2 focus-visible:outline-violet"
            >
              <PencilIcon className="size-6" />
              Compose
            </button>
          </div>
          <ul className="space-y-0.5">
            {FOLDERS.map((f) => {
              const active = pathname === `/webmail/${f.view}`;
              const count = "count" in f ? counts[f.count] : 0;
              return (
                <li key={f.view}>
                  <Link
                    href={`/webmail/${f.view}`}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-8 items-center gap-4 rounded-r-full pl-6 pr-4 text-sm ${
                      active ? "bg-[#e3e6f6] font-bold text-[#252580]" : "text-[#16164f] hover:bg-[#16164f]/5"
                    } ${count ? "font-bold" : ""}`}
                  >
                    <f.Icon className="size-5" />
                    <span className="flex-1">{f.label}</span>
                    {count > 0 && <span className="text-xs">{count}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-auto hidden px-6 pb-4 text-xs text-heading/50 lg:block">
            {me.email ? `Signed in as ${me.email}` : null}
          </p>
        </nav>

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white sm:mb-4 sm:mr-4 sm:rounded-2xl">
          {warning && (
            <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">{warning}</p>
          )}
          {children}
        </main>
      </div>

      {help && <ShortcutHelp onClose={() => setHelp(false)} />}
    </div>
  );
}

function SearchBox({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const current = pathname === "/webmail/search" ? (params.get("q") ?? "") : "";
  const [q, setQ] = useState(current);
  const [shown, setShown] = useState(current);
  if (shown !== current) {
    setShown(current);
    setQ(current);
  }
  return (
    <form
      role="search"
      className="flex h-12 min-w-0 max-w-3xl flex-1 items-center gap-2 rounded-full bg-[#eceff8] px-2 focus-within:bg-white focus-within:shadow-md"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/webmail/search?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <button
        type="submit"
        aria-label="Search"
        className="grid size-10 place-items-center rounded-full hover:bg-[#16164f]/5"
      >
        <SearchIcon className="size-6 text-heading/70" />
      </button>
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && (e.currentTarget.blur(), setQ(current))}
        placeholder="Search mail"
        aria-label="Search mail"
        title='Try from:name, to:, subject:"…", has:attachment, is:unread, is:starred, after:2026-01-01'
        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-heading/60"
      />
      {q && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setQ("")}
          className="grid size-10 place-items-center rounded-full hover:bg-[#16164f]/5"
        >
          <CloseIcon className="size-5 text-heading/70" />
        </button>
      )}
    </form>
  );
}

/** New mail appears without reloading: refresh every 30 s while visible, and on returning to the tab. */
function AutoRefresh({ inbox }: { inbox: number }) {
  const router = useRouter();
  useEffect(() => {
    document.title = inbox ? `Inbox (${inbox}) – Webmail` : "Webmail";
  }, [inbox]);
  useEffect(() => {
    const refresh = () => document.visibilityState === "visible" && router.refresh();
    const id = setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", refresh);
    };
  }, [router]);
  return null;
}

const SHORTCUTS: [string, string][] = [
  ["c", "Compose"],
  ["/", "Search"],
  ["j / k", "Next / previous conversation"],
  ["o or Enter", "Open conversation"],
  ["u", "Back to the list"],
  ["x", "Select conversation"],
  ["e", "Archive"],
  ["#", "Delete"],
  ["!", "Report spam"],
  ["s", "Star or unstar"],
  ["Shift + i / Shift + u", "Mark read / unread"],
  ["r / a / f", "Reply / reply all / forward"],
  ["Ctrl + Enter", "Send (in compose)"],
  ["?", "This list"],
];

function ShortcutHelp({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#16164f]/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center">
          <h2 id="shortcuts-title" className="flex-1 font-sans text-lg font-medium">
            Keyboard shortcuts
          </h2>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-full p-1 hover:bg-[#16164f]/5">
            <CloseIcon />
          </button>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="contents">
              <dt>
                <kbd className="rounded border border-[#16164f]/15 bg-[#eceff8] px-1.5 py-0.5 font-mono text-xs">
                  {k}
                </kbd>
              </dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/**
 * Ends the session through Payload's API and shows the Webmail sign-in page.
 * (The admin's /admin/logout would first ask people without 2-step to set it up.)
 */
function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const signOut = async () => {
    setBusy(true);
    await fetch("/api/users/logout", { method: "POST", credentials: "include" }).catch(() => undefined);
    window.location.replace("/webmail/login");
  };
  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      className="rounded-full px-4 py-2 text-heading/70 hover:bg-[#16164f]/5 disabled:opacity-60"
    >
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
