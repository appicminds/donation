import { redirect } from "next/navigation";
import type { MailSession } from "@/lib/mail/session";

const LOGIN = "/webmail/login";
/** The 2-step views only return to admin paths; /admin/webmail redirects on to /webmail. */
const VERIFY = "/admin/verify-totp?back=%2Fadmin%2Fwebmail";
const SETUP = "/admin/setup-totp?back=%2Fadmin%2Fwebmail";

/** Shown instead of the mailbox when the visitor cannot use Webmail (yet). */
export function Gate({ reason }: { reason: Extract<MailSession, { ok: false }>["reason"] }) {
  if (reason === "signed-out") redirect(LOGIN);
  const text = {
    "not-configured": ["Webmail is not available", "The server has no database configured."],
    "needs-2fa": [
      "Enter your 2-step code",
      "Your account uses 2-step verification. Enter the code from your app to open Webmail.",
    ],
    "needs-2fa-setup": [
      "Set up 2-step verification",
      "Your account has admin roles, so Webmail needs 2-step verification. Set it up once with an authenticator app, then Webmail opens.",
    ],
    "no-role": [
      "You don't have a mailbox",
      "Webmail is for staff with the Mail role. Ask a super admin to give you the Mail role and an address.",
    ],
  }[reason];
  const action =
    reason === "needs-2fa"
      ? { href: VERIFY, label: "Enter code" }
      : reason === "needs-2fa-setup"
        ? { href: SETUP, label: "Set up 2-step" }
        : { href: "/admin", label: "Go to the admin" };
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f5f7fc] p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand image */}
        <img
          src="/brand/logo.webp"
          alt="Comfort Kwaw Memorial Fund"
          width={185}
          height={44}
          className="mx-auto h-11 w-auto"
        />
        <h1 className="mt-4 font-sans text-xl font-medium">{text[0]}</h1>
        <p className="mt-2 text-sm text-heading/70">{text[1]}</p>
        <a
          href={action.href}
          className="mt-6 inline-block rounded-full bg-royal px-6 py-2.5 text-sm font-semibold text-cream hover:bg-[#1b1b66]"
        >
          {action.label}
        </a>
      </div>
    </main>
  );
}
