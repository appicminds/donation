"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { deleteForever, moveThreads, setRead, setStarred } from "@/lib/mail/actions";
import type { MailView, ThreadRow } from "@/lib/mail/queries";
import { useToast } from "./Compose";
import {
  ArchiveIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipIcon,
  InboxIcon,
  MarkReadIcon,
  MarkUnreadIcon,
  RefreshIcon,
  SpamIcon,
  StarIcon,
  StarOutlineIcon,
  TrashIcon,
} from "./icons";
import { typing } from "./MailFrame";
import { When } from "./When";

type Props = {
  view: MailView;
  title: string;
  rows: ThreadRow[];
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  q?: string;
};

const EMPTY: Record<MailView, string> = {
  inbox: "Your inbox is empty. New mail to your address appears here.",
  starred: "No starred messages. Stars let you mark messages to find them later.",
  sent: "No sent messages yet.",
  archive: "Nothing archived. Archived conversations leave the inbox but stay searchable.",
  spam: "Hooray, no spam here!",
  trash: "No conversations in Trash.",
  search: "No messages matched your search.",
};

export function ThreadList({ view, title, rows, page, pages, total, pageSize, q }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [cursor, setCursor] = useState(0);
  const [pending, start] = useTransition();
  // Optimistic copies so stars and read state react instantly.
  const [local, setLocal] = useState(rows);
  const [source, setSource] = useState(rows);
  if (source !== rows) {
    setSource(rows);
    setLocal(rows);
  }

  const ids = [...selected];
  const all = local.length > 0 && selected.size === local.length;
  const run = (label: string, fn: () => Promise<void>, hide = false) => {
    const target = new Set(selected);
    if (hide) setLocal((l) => l.filter((r) => !target.has(r.id)));
    setSelected(new Set());
    start(async () => {
      try {
        await fn();
        if (label) toast({ text: label }, 4000);
        router.refresh();
      } catch {
        toast({ text: "That did not work. Please try again." });
        setLocal(rows);
      }
    });
  };

  const archive = (t = ids) =>
    run(`Conversation${t.length > 1 ? "s" : ""} archived.`, () => moveThreads(t, "archive"), true);
  const trash = (t = ids) =>
    view === "trash" || view === "spam"
      ? window.confirm("Delete these conversations forever? This cannot be undone.") &&
        run("Deleted forever.", () => deleteForever(t), true)
      : run(`Moved to Trash.`, () => moveThreads(t, "trash"), true);
  const spam = (t = ids) =>
    view === "spam"
      ? run("Moved to Inbox.", () => moveThreads(t, "inbox"), true)
      : run("Reported as spam.", () => moveThreads(t, "spam"), true);
  const toInbox = (t = ids) => run("Moved to Inbox.", () => moveThreads(t, "inbox"), true);
  const read = (value: boolean, t = ids) => {
    setLocal((l) => l.map((r) => (t.includes(r.id) ? { ...r, unread: !value } : r)));
    run("", () => setRead(t, value));
  };
  const star = (row: ThreadRow) => {
    setLocal((l) => l.map((r) => (r.id === row.id ? { ...r, starred: !row.starred } : r)));
    start(async () => {
      await setStarred([row.id], !row.starred);
      router.refresh();
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || !local.length) return;
      const row = local[Math.min(cursor, local.length - 1)];
      const targets = selected.size ? [...selected] : row ? [row.id] : [];
      switch (e.key) {
        case "j":
          setCursor((c) => Math.min(c + 1, local.length - 1));
          break;
        case "k":
          setCursor((c) => Math.max(c - 1, 0));
          break;
        case "o":
        case "Enter":
          if (row) router.push(`/webmail/t/${row.id}`);
          break;
        case "x":
          if (row)
            setSelected((s) => {
              const n = new Set(s);
              if (n.has(row.id)) n.delete(row.id);
              else n.add(row.id);
              return n;
            });
          break;
        case "e":
          if (view !== "archive") archive(targets);
          break;
        case "#":
          trash(targets);
          break;
        case "!":
          spam(targets);
          break;
        case "s":
          if (row) star(row);
          break;
        case "I":
          read(true, targets);
          break;
        case "U":
          read(false, targets);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(page * pageSize, total);
  const href = (p: number) => `?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;
  const hasUnreadSelected = local.some((r) => selected.has(r.id) && r.unread);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h1 className="sr-only">{title}</h1>
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-[#16164f]/5 px-2 sm:px-4">
        <label className="grid size-10 place-items-center rounded hover:bg-[#16164f]/5" title="Select all">
          <input
            type="checkbox"
            aria-label="Select all"
            checked={all}
            ref={(el) => {
              if (el) el.indeterminate = selected.size > 0 && !all;
            }}
            onChange={() => setSelected(all ? new Set() : new Set(local.map((r) => r.id)))}
            className="size-4 accent-violet"
          />
        </label>
        {selected.size === 0 ? (
          <IconButton label="Refresh" onClick={() => start(() => router.refresh())}>
            <RefreshIcon className={`size-5 ${pending ? "animate-spin" : ""}`} />
          </IconButton>
        ) : (
          <>
            {view !== "archive" && view !== "trash" && view !== "spam" && (
              <IconButton label="Archive (e)" onClick={() => archive()}>
                <ArchiveIcon />
              </IconButton>
            )}
            {(view === "archive" || view === "trash") && (
              <IconButton label="Move to Inbox" onClick={() => toInbox()}>
                <InboxIcon />
              </IconButton>
            )}
            {view !== "trash" && (
              <IconButton label={view === "spam" ? "Not spam" : "Report spam (!)"} onClick={() => spam()}>
                <SpamIcon />
              </IconButton>
            )}
            <IconButton
              label={view === "trash" || view === "spam" ? "Delete forever" : "Delete (#)"}
              onClick={() => trash()}
            >
              <TrashIcon />
            </IconButton>
            <span className="mx-1 h-5 w-px bg-[#16164f]/10" />
            {hasUnreadSelected ? (
              <IconButton label="Mark as read" onClick={() => read(true)}>
                <MarkReadIcon />
              </IconButton>
            ) : (
              <IconButton label="Mark as unread" onClick={() => read(false)}>
                <MarkUnreadIcon />
              </IconButton>
            )}
            <span className="ml-2 text-sm text-heading/60">{selected.size} selected</span>
          </>
        )}
        <div className="ml-auto flex items-center gap-1 text-xs text-heading/70">
          {total > 0 && (
            <span className="mr-2 hidden sm:inline">
              {from}–{to} of {total}
            </span>
          )}
          <PageLink href={page > 1 ? href(page - 1) : null} label="Newer">
            <ChevronLeftIcon />
          </PageLink>
          <PageLink href={page < pages ? href(page + 1) : null} label="Older">
            <ChevronRightIcon />
          </PageLink>
        </div>
      </div>

      {view === "search" && q && (
        <p className="border-b border-[#16164f]/5 px-4 py-2 text-sm text-heading/70">
          Results for <strong className="text-heading">{q}</strong> (not including Spam and Trash)
        </p>
      )}
      {view === "trash" && local.length > 0 && (
        <p className="border-b border-[#16164f]/5 bg-[#f5f7fc] px-4 py-2 text-center text-sm text-heading/70">
          Conversations in Trash stay until you delete them forever.
        </p>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {local.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-heading/60">{EMPTY[view]}</p>
        ) : (
          <ul aria-label={title}>
            {local.map((r, i) => {
              const isSel = selected.has(r.id);
              return (
                <li
                  key={r.id}
                  onMouseEnter={() => setCursor(i)}
                  className={`group relative flex items-center border-b border-[#16164f]/5 py-2 pr-4 text-sm sm:h-10 sm:py-0 ${
                    isSel ? "bg-[#e3e6f6]" : r.unread ? "bg-white" : "bg-[#f8f9fd]"
                  } hover:z-10 hover:shadow-[inset_1px_0_0_#d5dbec,inset_-1px_0_0_#d5dbec,0_1px_2px_0_rgba(60,64,67,.3),0_1px_3px_1px_rgba(60,64,67,.15)] ${
                    cursor === i ? "before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-violet" : ""
                  }`}
                >
                  <label className="grid size-10 shrink-0 place-items-center pl-2">
                    <input
                      type="checkbox"
                      aria-label={`Select: ${r.subject}`}
                      checked={isSel}
                      onChange={() =>
                        setSelected((s) => {
                          const n = new Set(s);
                          if (n.has(r.id)) n.delete(r.id);
                          else n.add(r.id);
                          return n;
                        })
                      }
                      className="size-4 accent-violet"
                    />
                  </label>
                  <button
                    type="button"
                    aria-label={r.starred ? "Starred" : "Not starred"}
                    aria-pressed={r.starred}
                    onClick={() => star(r)}
                    className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-[#16164f]/5"
                  >
                    {r.starred ? (
                      <StarIcon className="size-5 text-gold" />
                    ) : (
                      <StarOutlineIcon className="size-5 text-heading/30" />
                    )}
                  </button>
                  <Link
                    href={`/webmail/t/${r.id}`}
                    className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-x-3 pl-2 focus-visible:outline-none sm:flex"
                  >
                    <span
                      className={`truncate sm:w-48 sm:shrink-0 ${r.unread ? "font-bold text-[#16164f]" : "text-heading/80"}`}
                    >
                      {r.people}
                      {r.count > 1 && <span className="ml-1 text-xs font-normal text-heading/60">{r.count}</span>}
                    </span>
                    <span className="col-start-2 row-start-1 flex items-center gap-2 sm:order-last">
                      {r.hasAttachments && <ClipIcon className="size-4 shrink-0 text-heading/50" />}
                      <When
                        iso={r.lastMessageAt}
                        className={`shrink-0 text-right text-xs sm:w-16 sm:group-hover:invisible ${r.unread ? "font-bold text-[#16164f]" : "text-heading/70"}`}
                      />
                    </span>
                    <span className="col-span-2 min-w-0 truncate sm:flex-1">
                      <span className={r.unread ? "font-bold text-[#16164f]" : "text-heading/90"}>{r.subject}</span>
                      {r.snippet && (
                        <>
                          <span className="hidden text-heading/60 sm:inline"> – </span>
                          <span className="block truncate text-heading/60 sm:inline">{r.snippet}</span>
                        </>
                      )}
                    </span>
                  </Link>
                  {/* Hover actions, like Gmail */}
                  <div className="absolute right-3 hidden items-center gap-0.5 bg-inherit sm:group-hover:flex">
                    {view !== "archive" && view !== "trash" && view !== "spam" && (
                      <IconButton label="Archive" small onClick={() => archive([r.id])}>
                        <ArchiveIcon className="size-4" />
                      </IconButton>
                    )}
                    <IconButton label="Delete" small onClick={() => trash([r.id])}>
                      <TrashIcon className="size-4" />
                    </IconButton>
                    <IconButton
                      label={r.unread ? "Mark as read" : "Mark as unread"}
                      small
                      onClick={() => read(r.unread, [r.id])}
                    >
                      {r.unread ? <MarkReadIcon className="size-4" /> : <MarkUnreadIcon className="size-4" />}
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export function IconButton({
  label,
  onClick,
  children,
  small,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`grid ${small ? "size-8" : "size-10"} place-items-center rounded-full text-heading/70 hover:bg-[#16164f]/5 hover:text-heading focus-visible:outline-2 focus-visible:outline-violet`}
    >
      {children}
    </button>
  );
}

function PageLink({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
  return href ? (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-full hover:bg-[#16164f]/5"
    >
      {children}
    </Link>
  ) : (
    <span aria-hidden="true" className="grid size-8 place-items-center text-heading/25">
      {children}
    </span>
  );
}
