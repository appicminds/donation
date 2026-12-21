import { MailError, sendMail, type OutgoingFile } from "@/lib/mail/send";
import { getMailSession } from "@/lib/mail/session";

/**
 * POST /webmail/send (multipart form). A route handler rather than a server action
 * so attachments up to 25 MB fit (server actions are capped at a few MB).
 */
export async function POST(request: Request) {
  const s = await getMailSession();
  if (!s.ok) return Response.json({ error: "Please sign in again." }, { status: 401 });

  // Same-origin only: the session cookie must not be usable from another site's form.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin && origin !== process.env.NEXT_PUBLIC_SERVER_URL) {
    return Response.json({ error: "Cross-site request refused." }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "The message could not be read. Attachments may be too large." }, { status: 400 });
  }
  const str = (k: string) => String(form.get(k) ?? "");
  const files: OutgoingFile[] = [];
  for (const f of form.getAll("files")) {
    if (f instanceof File && f.size > 0) {
      files.push({
        filename: f.name.replace(/[\r\n"\\/]/g, "_").slice(0, 200) || "attachment",
        contentType: f.type || "application/octet-stream",
        bytes: new Uint8Array(await f.arrayBuffer()),
      });
    }
  }
  const related = Number(str("relatedMessageId")) || undefined;
  const mode = (["reply", "forward"].includes(str("mode")) ? str("mode") : "new") as "new" | "reply" | "forward";

  try {
    const message = await sendMail(s.payload, s.user, {
      to: str("to"),
      cc: str("cc"),
      bcc: str("bcc"),
      subject: str("subject"),
      html: str("html"),
      relatedMessageId: related,
      mode,
      attachments: files,
      forwardAttachmentIds: form.getAll("forwardAttachmentIds").map(Number).filter(Boolean),
    });
    const thread = typeof message.thread === "object" ? message.thread.id : message.thread;
    return Response.json({ ok: true, threadId: thread, messageId: message.id });
  } catch (error) {
    if (error instanceof MailError) return Response.json({ error: error.message }, { status: 400 });
    console.error("[webmail] send failed", error);
    return Response.json({ error: "Something went wrong. The message was not sent." }, { status: 500 });
  }
}
