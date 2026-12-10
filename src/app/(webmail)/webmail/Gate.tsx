import { redirect } from "next/navigation";
import type { MailSession } from "@/lib/mail/session";

const LOGIN = "/admin/login?redirect=%2Fwebmail";

/** Shown instead of the mailbox when the visitor cannot use Webmail (yet). */
export function Gate({ reason }: { reason: Extract<MailSession, { ok: false }>["reason"] }) {
  if (reason === "signed-out") redirect(LOGIN);
  const text = {
    "not-configured": ["Webmail is not available", "The server has no database configured."],
    "needs-2fa": [
      "Verify it's you",
      "Enter your 2-step verification code in the admin first, then come back to Webmail.",
    ],
    "no-role": [
      "You don't have a mailbox",
      "Webmail is for staff with the Mail role. Ask a super admin to give you the Mail role and an address.",
    ],
  }[reason];
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f6f3f8] p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-plum font-display text-xl font-semibold text-gold">
          CK
        </span>
        <h1 className="mt-4 font-sans text-xl font-medium">{text[0]}</h1>
        <p className="mt-2 text-sm text-ink/70">{text[1]}</p>
        <a
          href={reason === "needs-2fa" ? "/admin" : "/admin"}
          className="mt-6 inline-block rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-white hover:bg-royal"
        >
          Go to the admin
        </a>
      </div>
    </main>
  );
}
