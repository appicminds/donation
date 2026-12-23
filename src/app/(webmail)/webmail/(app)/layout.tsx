import { connection } from "next/server";
import { Suspense } from "react";
import { MailFrame } from "@/components/webmail/MailFrame";
import { mailDomain } from "@/lib/mail/address";
import { unreadCounts } from "@/lib/mail/queries";
import { senderOf } from "@/lib/mail/send";
import { getMailSession } from "@/lib/mail/session";
import { Gate } from "./Gate";

export default function WebmailLayout({ children }: LayoutProps<"/webmail">) {
  return (
    <Suspense fallback={<Loading />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="grid h-dvh place-items-center text-sm text-heading/60" role="status">
      Loading Webmail…
    </div>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  await connection(); // personal, per-request: never prerendered or cached
  const s = await getMailSession();
  if (!s.ok) return <Gate reason={s.reason} />;

  const counts = await unreadCounts(s.payload, s.user);
  const sender = senderOf(s.user);
  const name = s.user.mailbox?.displayName || s.user.name || s.user.email;
  const warning = !mailDomain()
    ? "Webmail is not fully set up: MAIL_DOMAIN is missing on the server, so mail cannot be sent or received."
    : !sender
      ? "Your mailbox address is not set yet. A super admin can set it on your user in the admin (Webmail mailbox)."
      : !process.env.RESEND_API_KEY
        ? "RESEND_API_KEY is not set: messages are saved but not actually sent (development mode)."
        : null;

  return (
    <MailFrame
      me={{ name, email: sender?.email ?? null, initial: name.trim().charAt(0).toUpperCase() || "?" }}
      counts={counts}
      signature={s.user.mailbox?.signature ?? ""}
      warning={warning}
    >
      {children}
    </MailFrame>
  );
}
