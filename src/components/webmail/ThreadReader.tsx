"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { replySubject } from "@/lib/mail/address";
import { deleteForever, moveThreads, setRead, setStarred } from "@/lib/mail/actions";
import { emailDocument } from "@/lib/mail/document";
import { formatSize, useCompose, useToast, type ComposeDraft } from "./Compose";
import {
  ArchiveIcon,
  BackIcon,
  DownloadIcon,
  ForwardIcon,
  ImageIcon,
  InboxIcon,
  MarkUnreadIcon,
  ReplyAllIcon,
  ReplyIcon,
  SpamIcon,
  StarIcon,
  StarOutlineIcon,
  TrashIcon,
} from "./icons";
import { typing } from "./MailFrame";
import { IconButton } from "./ThreadList";
import { When } from "./When";

type Addr = { name?: string; email: string };

export type ReaderMessage = {
  id: number;
  direction: "in" | "out";
  fromName: string | null;
  fromEmail: string;
  to: Addr[];
  cc: Addr[];
  bcc: Addr[];
  replyTo: string | null;
  subject: string;
  date: string | null;
  status: string;
  statusDetail: string | null;
  openedAt: string | null;
  read: boolean;
  snippet: string;
  bodyHtml: string;
  bodyHtmlImages: string | null;
  blockedImages: number;
  spamVerdict: string | null;
  files: { id: number; filename: string; size: number | null }[];
};

export type ReaderThread = {
  id: number;
  subject: string;
  folder: string;
  starred: boolean;
  unread: boolean;
};

const STATUS_LABEL: Record<string, [string, string]> = {
  queued: ["Sending", "bg-[#16164f]/5 text-heading/70"],
  sent: ["Sent", "bg-[#16164f]/5 text-heading/70"],
  delayed: ["Delivery delayed", "bg-amber-100 text-amber-900"],
  delivered: ["Delivered", "bg-emerald-50 text-emerald-800"],
  bounced: ["Bounced", "bg-red-100 text-red-800"],
  complained: ["Marked as spam by recipient", "bg-red-100 text-red-800"],
  failed: ["Not sent", "bg-red-100 text-red-800"],
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const fmt = (a: Addr) => (a.name ? `${a.name} <${a.email}>` : a.email);
const nameOf = (m: ReaderMessage) => (m.direction === "out" ? "me" : m.fromName || m.fromEmail);

export function ThreadReader({
  thread,
  messages,
  myEmail,
}: {
  thread: ReaderThread;
  messages: ReaderMessage[];
  myEmail: string | null;
}) {
  const router = useRouter();
  const compose = useCompose();
  const toast = useToast();
  const [, start] = useTransition();
  const [starred, setStar] = useState(thread.starred);
  const last = messages[messages.length - 1];
  const [open, setOpen] = useState<Set<number>>(
    () => new Set(messages.filter((m) => !m.read || m === last).map((m) => m.id)),
  );
  const back = () => router.push(`/webmail/${thread.folder === "inbox" ? "inbox" : thread.folder}`);

  // Opening a conversation marks it read.
  useEffect(() => {
    if (thread.unread)
      setRead([thread.id], true).then(
        () => router.refresh(),
        () => {},
      );
  }, [thread.id, thread.unread, router]);

  const act = (label: string, fn: () => Promise<void>, leave = true) =>
    start(async () => {
      try {
        await fn();
        toast({ text: label }, 4000);
        if (leave) back();
        else router.refresh();
      } catch {
        toast({ text: "That did not work. Please try again." });
      }
    });

  const quoteOf = (m: ReaderMessage) =>
    `<div class="gmail_quote"><p>On ${esc(new Date(m.date ?? Date.now()).toLocaleString())}, ${esc(
      m.fromName ? `${m.fromName} <${m.fromEmail}>` : m.fromEmail,
    )} wrote:</p><blockquote style="margin:0 0 0 .8ex;border-left:1px solid #d5dbec;padding-left:1ex">${m.bodyHtmlImages ?? m.bodyHtml}</blockquote></div>`;

  const reply = (m: ReaderMessage, all: boolean) => {
    const mine = (e: string) => Boolean(myEmail) && e.toLowerCase() === myEmail;
    let to: string[];
    let cc: string[] = [];
    if (m.direction === "out") {
      to = m.to.map(fmt);
      if (all) cc = m.cc.map(fmt);
    } else {
      to = [m.replyTo || (m.fromName ? `${m.fromName} <${m.fromEmail}>` : m.fromEmail)];
      if (all) {
        const seen = new Set(to.map((t) => t.toLowerCase()));
        for (const a of [...m.to, ...m.cc]) {
          if (mine(a.email) || seen.has(a.email.toLowerCase())) continue;
          seen.add(a.email.toLowerCase());
          cc.push(fmt(a));
        }
      }
    }
    compose.open({
      to,
      cc,
      subject: replySubject(m.subject, "reply"),
      quoteHtml: quoteOf(m),
      relatedMessageId: m.id,
      mode: "reply",
    } satisfies ComposeDraft);
  };

  const forward = (m: ReaderMessage) => {
    const header = [
      "---------- Forwarded message ---------",
      `From: ${m.fromName ? `${m.fromName} <${m.fromEmail}>` : m.fromEmail}`,
      `Date: ${new Date(m.date ?? Date.now()).toLocaleString()}`,
      `Subject: ${m.subject}`,
      `To: ${m.to.map(fmt).join(", ")}`,
      ...(m.cc.length ? [`Cc: ${m.cc.map(fmt).join(", ")}`] : []),
    ]
      .map(esc)
      .join("<br>");
    compose.open({
      subject: replySubject(m.subject, "forward"),
      quoteHtml: `<div class="gmail_quote">${header}<br><br>${m.bodyHtmlImages ?? m.bodyHtml}</div>`,
      relatedMessageId: m.id,
      mode: "forward",
      forwardFiles: m.files,
    });
  };

  const toggleStar = () => {
    setStar((s) => !s);
    start(() => setStarred([thread.id], !starred));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || !last) return;
      const k = e.key;
      if (k === "r") reply(last, false);
      else if (k === "a") reply(last, true);
      else if (k === "f") forward(last);
      else if (k === "u") back();
      else if (k === "e") act("Conversation archived.", () => moveThreads([thread.id], "archive"));
      else if (k === "#") act("Moved to Trash.", () => moveThreads([thread.id], "trash"));
      else if (k === "!") act("Reported as spam.", () => moveThreads([thread.id], "spam"));
      else if (k === "s") toggleStar();
      else if (k === "U") act("Marked as unread.", () => setRead([thread.id], false));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const inTrashOrSpam = thread.folder === "trash" || thread.folder === "spam";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-[#16164f]/5 px-2 sm:px-4">
        <IconButton label="Back to list (u)" onClick={back}>
          <BackIcon />
        </IconButton>
        {thread.folder === "inbox" && (
          <IconButton
            label="Archive (e)"
            onClick={() => act("Conversation archived.", () => moveThreads([thread.id], "archive"))}
          >
            <ArchiveIcon />
          </IconButton>
        )}
        {(thread.folder === "archive" || inTrashOrSpam || thread.folder === "sent") && (
          <IconButton
            label="Move to Inbox"
            onClick={() => act("Moved to Inbox.", () => moveThreads([thread.id], "inbox"), false)}
          >
            <InboxIcon />
          </IconButton>
        )}
        {thread.folder !== "spam" && thread.folder !== "trash" && (
          <IconButton
            label="Report spam (!)"
            onClick={() => act("Reported as spam.", () => moveThreads([thread.id], "spam"))}
          >
            <SpamIcon />
          </IconButton>
        )}
        <IconButton
          label={inTrashOrSpam ? "Delete forever" : "Delete (#)"}
          onClick={() =>
            inTrashOrSpam
              ? window.confirm("Delete this conversation forever? This cannot be undone.") &&
                act("Deleted forever.", () => deleteForever([thread.id]))
              : act("Moved to Trash.", () => moveThreads([thread.id], "trash"))
          }
        >
          <TrashIcon />
        </IconButton>
        <IconButton label="Mark as unread" onClick={() => act("Marked as unread.", () => setRead([thread.id], false))}>
          <MarkUnreadIcon />
        </IconButton>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-5 sm:px-6">
          <div className="mb-4 flex items-start gap-3 pl-0 sm:pl-14">
            <h1 className="flex-1 font-sans text-[22px] font-normal leading-snug text-[#16164f]">{thread.subject}</h1>
            <span className="mt-1 rounded bg-[#16164f]/5 px-1.5 py-0.5 text-xs capitalize text-heading/70">
              {thread.folder}
            </span>
            <button
              type="button"
              aria-label={starred ? "Starred" : "Not starred"}
              aria-pressed={starred}
              onClick={toggleStar}
              className="rounded-full p-1 hover:bg-[#16164f]/5"
            >
              {starred ? (
                <StarIcon className="size-5 text-gold" />
              ) : (
                <StarOutlineIcon className="size-5 text-heading/40" />
              )}
            </button>
          </div>

          {messages.some((m) => m.spamVerdict) && thread.folder === "spam" && (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-900 sm:ml-14">
              <strong>Why is this message in spam?</strong> It failed the sender&apos;s authentication checks, so it may
              not be from who it says. Be careful with links and attachments.
            </p>
          )}

          <ol className="divide-y divide-[#16164f]/10 border-y border-[#16164f]/10">
            {messages.map((m) => (
              <li key={m.id}>
                {open.has(m.id) ? (
                  <Message
                    m={m}
                    myEmail={myEmail}
                    onCollapse={
                      messages.length > 1 && m !== last
                        ? () => setOpen((s) => new Set([...s].filter((x) => x !== m.id)))
                        : undefined
                    }
                    onReply={() => reply(m, false)}
                    onReplyAll={() => reply(m, true)}
                    onForward={() => forward(m)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpen((s) => new Set([...s, m.id]))}
                    className="flex w-full items-center gap-3 py-3 text-left text-sm hover:bg-black/[.02]"
                  >
                    <Avatar m={m} small />
                    <span className="w-40 shrink-0 truncate font-semibold">{nameOf(m)}</span>
                    <span className="min-w-0 flex-1 truncate text-heading/60">{m.snippet}</span>
                    <When iso={m.date} className="shrink-0 text-xs text-heading/60" />
                  </button>
                )}
              </li>
            ))}
          </ol>

          {last && (
            <div className="mt-6 flex flex-wrap gap-3 sm:pl-14">
              <ActionPill onClick={() => reply(last, false)} Icon={ReplyIcon} label="Reply" />
              {last.to.length + last.cc.length > 1 && (
                <ActionPill onClick={() => reply(last, true)} Icon={ReplyAllIcon} label="Reply all" />
              )}
              <ActionPill onClick={() => forward(last)} Icon={ForwardIcon} label="Forward" />
            </div>
          )}
          <p className="mt-10 text-center text-xs text-heading/40">
            <Link href="/webmail/inbox" className="hover:underline">
              Back to Inbox
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function ActionPill({
  onClick,
  Icon,
  label,
}: {
  onClick: () => void;
  Icon: (p: { className?: string }) => React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-full border border-[#16164f]/25 px-5 py-2 text-sm font-medium text-heading/80 hover:bg-[#16164f]/5 focus-visible:outline-2 focus-visible:outline-violet"
    >
      <Icon className="size-5" />
      {label}
    </button>
  );
}

const COLORS = [
  "bg-violet",
  "bg-royal",
  "bg-[#252580]",
  "bg-[#188038]",
  "bg-[#b06000]",
  "bg-[#c5221f]",
  "bg-[#4040a8]",
];
function Avatar({ m, small }: { m: ReaderMessage; small?: boolean }) {
  const seed = [...m.fromEmail].reduce((n, c) => n + c.charCodeAt(0), 0);
  const letter =
    (m.fromName || m.fromEmail)
      .replace(/[^\p{L}\p{N}]/gu, "")
      .charAt(0)
      .toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-medium text-white ${COLORS[seed % COLORS.length]} ${
        small ? "size-8 text-sm" : "size-10 text-base"
      }`}
    >
      {letter}
    </span>
  );
}

function Message({
  m,
  myEmail,
  onCollapse,
  onReply,
  onReplyAll,
  onForward,
}: {
  m: ReaderMessage;
  myEmail: string | null;
  onCollapse?: () => void;
  onReply: () => void;
  onReplyAll: () => void;
  onForward: () => void;
}) {
  const [details, setDetails] = useState(false);
  const [images, setImages] = useState(false);
  const recipients = [...m.to, ...m.cc];
  const toLine = recipients
    .map((a) => (myEmail && a.email.toLowerCase() === myEmail ? "me" : a.name || a.email))
    .join(", ");
  const status = m.direction === "out" ? STATUS_LABEL[m.status] : undefined;

  return (
    <article className="py-4" aria-label={`Message from ${nameOf(m)}`}>
      <div className="flex gap-3">
        <Avatar m={m} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <button type="button" onClick={onCollapse} disabled={!onCollapse} className="text-left">
              <span className="font-semibold text-[#16164f]">{m.fromName || m.fromEmail}</span>{" "}
              {m.fromName && <span className="text-xs text-heading/60">&lt;{m.fromEmail}&gt;</span>}
            </button>
            {status && (
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${status[1]}`}
                title={m.statusDetail ?? undefined}
              >
                {status[0]}
                {m.openedAt ? " · Opened" : ""}
              </span>
            )}
            <span className="ml-auto flex items-center gap-1">
              <When iso={m.date} long className="text-xs text-heading/60" />
              <IconButton label="Reply" small onClick={onReply}>
                <ReplyIcon className="size-4" />
              </IconButton>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDetails((d) => !d)}
            className="text-xs text-heading/60 hover:underline"
          >
            to {toLine || "(undisclosed recipients)"} ▾
          </button>
          {details && (
            <dl className="mt-2 grid w-fit grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-lg border border-[#16164f]/10 p-3 text-xs shadow-sm">
              <dt className="text-right text-heading/50">from:</dt>
              <dd>{m.fromName ? `${m.fromName} <${m.fromEmail}>` : m.fromEmail}</dd>
              {m.replyTo && (
                <>
                  <dt className="text-right text-heading/50">reply-to:</dt>
                  <dd>{m.replyTo}</dd>
                </>
              )}
              <dt className="text-right text-heading/50">to:</dt>
              <dd>{m.to.map(fmt).join(", ")}</dd>
              {m.cc.length > 0 && (
                <>
                  <dt className="text-right text-heading/50">cc:</dt>
                  <dd>{m.cc.map(fmt).join(", ")}</dd>
                </>
              )}
              {m.bcc.length > 0 && (
                <>
                  <dt className="text-right text-heading/50">bcc:</dt>
                  <dd>{m.bcc.map(fmt).join(", ")}</dd>
                </>
              )}
              <dt className="text-right text-heading/50">date:</dt>
              <dd>
                <When iso={m.date} long />
              </dd>
              <dt className="text-right text-heading/50">subject:</dt>
              <dd>{m.subject}</dd>
              {m.statusDetail && (
                <>
                  <dt className="text-right text-heading/50">status:</dt>
                  <dd>{m.statusDetail}</dd>
                </>
              )}
            </dl>
          )}

          {m.blockedImages > 0 && !images && (
            <p className="mt-3 flex flex-wrap items-center gap-2 rounded bg-[#eceff8] px-3 py-2 text-xs text-heading/80">
              <ImageIcon className="size-4" />
              Images are not displayed to protect your privacy.
              <button
                type="button"
                onClick={() => setImages(true)}
                className="font-semibold text-[#252580] hover:underline"
              >
                Display images below
              </button>
            </p>
          )}

          <MessageBody html={images && m.bodyHtmlImages ? m.bodyHtmlImages : m.bodyHtml} images={images} />

          {m.files.length > 0 && (
            <div className="mt-4 border-t border-[#16164f]/10 pt-3">
              <p className="mb-2 text-sm font-medium text-heading/80">
                {m.files.length} attachment{m.files.length > 1 ? "s" : ""}
              </p>
              <ul className="flex flex-wrap gap-3">
                {m.files.map((f) => (
                  <li key={f.id}>
                    <a
                      href={`/webmail/attachments/${f.id}`}
                      className="flex w-52 items-center gap-2 rounded-lg border border-[#16164f]/15 px-3 py-2 text-sm hover:bg-black/[.03]"
                      download
                    >
                      <DownloadIcon className="size-5 shrink-0 text-heading/60" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{f.filename}</span>
                        {f.size != null && <span className="text-xs text-heading/60">{formatSize(f.size)}</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-3 flex gap-2 sm:hidden">
            <IconButton label="Reply all" small onClick={onReplyAll}>
              <ReplyAllIcon className="size-4" />
            </IconButton>
            <IconButton label="Forward" small onClick={onForward}>
              <ForwardIcon className="size-4" />
            </IconButton>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * The message body in a sandboxed iframe: no scripts can run, links open in a
 * new tab, and the page's CSP stops remote images until the reader allows them.
 */
function MessageBody({ html, images }: { html: string; images: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(80);
  // Measure the content, not the frame's viewport, or the frame would keep growing.
  const fit = useCallback(() => {
    const body = frame.current?.contentDocument?.body;
    if (!body) return;
    const style = getComputedStyle(body);
    const h =
      Math.ceil(body.getBoundingClientRect().height + parseFloat(style.marginTop) + parseFloat(style.marginBottom)) + 4;
    setHeight((old) => (Math.abs(old - h) > 2 ? Math.min(h, 20000) : old));
  }, []);
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc?.body) return;
    const ro = new ResizeObserver(fit);
    ro.observe(doc.body);
    doc.querySelectorAll("img").forEach((img) => img.addEventListener("load", fit, { once: true }));
    return () => ro.disconnect();
  }, [html, images, fit]);
  return (
    <iframe
      ref={frame}
      title="Message"
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      srcDoc={emailDocument(html, { showImages: images })}
      onLoad={() => {
        fit();
        const doc = frame.current?.contentDocument;
        if (doc?.body) new ResizeObserver(fit).observe(doc.body);
      }}
      style={{ height }}
      className="mt-3 w-full border-0"
    />
  );
}
