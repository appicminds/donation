import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ThreadReader, type ReaderMessage } from "@/components/webmail/ThreadReader";
import { textToHtml } from "@/lib/mail/document";
import { getThread } from "@/lib/mail/queries";
import { sanitizeEmailHtml } from "@/lib/mail/sanitize";
import { senderOf } from "@/lib/mail/send";
import { getMailSession } from "@/lib/mail/session";

export default function ThreadPage(props: PageProps<"/webmail/t/[id]">) {
  return (
    <Suspense fallback={<div className="flex-1 animate-pulse p-8" role="status" aria-label="Loading" />}>
      <Thread {...props} />
    </Suspense>
  );
}

type Addr = { name?: string; email: string };
const list = (v: unknown): Addr[] =>
  Array.isArray(v) ? v.filter((a): a is Addr => Boolean(a && typeof a === "object" && "email" in a)) : [];

async function Thread({ params }: PageProps<"/webmail/t/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const s = await getMailSession();
  if (!s.ok) return null;
  const data = await getThread(s.payload, s.user, id);
  if (!data) notFound(); // another mailbox's thread looks exactly like a missing one

  const messages: ReaderMessage[] = data.messages.map((m) => {
    const blocked = m.html ? sanitizeEmailHtml(m.html) : null;
    return {
      id: m.id,
      direction: m.direction,
      fromName: m.fromName ?? null,
      fromEmail: m.fromEmail ?? "",
      to: list(m.to),
      cc: list(m.cc),
      bcc: m.direction === "out" ? list(m.bcc) : [],
      replyTo: m.replyTo ?? null,
      subject: m.subject ?? "",
      date: m.sentAt ?? m.createdAt,
      status: m.status,
      statusDetail: m.statusDetail ?? null,
      openedAt: m.openedAt ?? null,
      read: Boolean(m.read),
      snippet: m.snippet ?? "",
      bodyHtml: blocked ? blocked.html : textToHtml(m.text ?? ""),
      bodyHtmlImages:
        blocked && blocked.blockedImages > 0 ? sanitizeEmailHtml(m.html!, { showImages: true }).html : null,
      blockedImages: blocked?.blockedImages ?? 0,
      spamVerdict: m.spamVerdict ?? null,
      files: m.files.filter((f) => !f.inline).map((f) => ({ id: f.id, filename: f.filename, size: f.size ?? null })),
    };
  });

  return (
    <ThreadReader
      key={id}
      thread={{
        id: data.thread.id,
        subject: data.thread.subject || "(no subject)",
        folder: data.thread.folder,
        starred: Boolean(data.thread.starred),
        unread: (data.thread.unreadCount ?? 0) > 0,
      }}
      messages={messages}
      myEmail={senderOf(s.user)?.email ?? null}
    />
  );
}
