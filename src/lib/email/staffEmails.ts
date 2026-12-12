import { layout } from "@/lib/submissions/emails";

/** How long the link in a welcome email works. Ordinary password resets keep Payload's 1 hour. */
export const INVITE_LINK_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const resetUrl = (token: string) => `${process.env.NEXT_PUBLIC_SERVER_URL ?? ""}/admin/reset/${token}`;

export const INVITE_SUBJECT = "You've been added to the Comfort Kwaw Memorial Fund team";

/** The welcome email a new staff member receives at their personal address. */
export function inviteEmail(opts: { name?: string | null; loginEmail: string; token: string; roles?: string[] }) {
  const site = process.env.NEXT_PUBLIC_SERVER_URL ?? "";
  const mailOnly = (opts.roles ?? []).every((r) => r === "mail");
  const hello = opts.name?.trim() ? `Hello ${opts.name.trim().split(/\s+/)[0]},` : "Hello,";
  return layout("Welcome to the team", [
    hello,
    "You have been given an account for the Comfort Kwaw Memorial Fund website.",
    `Your new email address is ${opts.loginEmail}. You will use it to sign in, and to send and receive mail at ${site}/webmail.`,
    "Choose your password with the button below. The link works for 7 days.",
    { label: "Set your password", href: resetUrl(opts.token) },
    mailOnly
      ? "After that, sign in at the Webmail address above. For extra security you can turn on a 2-step code in Webmail settings."
      : "Before using the admin panel you will also set up a 2-step code with an authenticator app (for example Google Authenticator or Microsoft Authenticator). Webmail only needs your password unless you turn the code on.",
    "If you were not expecting this email, you can ignore it.",
  ]);
}

/** Payload's "Forgot password" email. Sent to the personal address (see staffReroute). */
export function resetEmailHtml(token: string, loginEmail?: string) {
  return layout("Set a new password", [
    `Someone asked to reset the password for ${loginEmail ?? "your account"}.`,
    "Choose a new password with the button below. The link works for 1 hour.",
    { label: "Set a new password", href: resetUrl(token) },
    "If you did not ask for this, you can ignore this email. Your password stays the same.",
  ]).html;
}
