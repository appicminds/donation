import Link from "next/link";
import { Suspense } from "react";
import { SettingsForm } from "@/components/webmail/SettingsForm";
import { senderOf } from "@/lib/mail/send";
import { getMailSession } from "@/lib/mail/session";

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const s = await getMailSession();
  if (!s.ok) return null;
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-2xl px-6 py-8">
        <h1 className="font-sans text-[22px] font-normal">Settings</h1>
        <p className="mt-1 text-sm text-heading/70">
          Your address: <strong>{senderOf(s.user)?.email ?? "not set yet (ask a super admin)"}</strong>
        </p>
        <SettingsForm
          displayName={s.user.mailbox?.displayName ?? s.user.name ?? ""}
          signature={s.user.mailbox?.signature ?? ""}
        />
        <section className="mt-10 border-t border-[#16164f]/10 pt-8" aria-labelledby="two-step">
          <h2 id="two-step" className="font-sans text-base font-medium">
            2-step verification
          </h2>
          {s.twoStepOn ? (
            <p className="mt-1 text-sm text-heading/70">
              <span className="font-medium text-emerald-700">On.</span> You enter a code from your authenticator app
              each time you sign in.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-heading/70">
                Off. Recommended: protect your mailbox with a code from an authenticator app, such as Google
                Authenticator or Microsoft Authenticator. Once on, it can&apos;t be turned off.
              </p>
              <Link
                prefetch={false}
                href="/admin/setup-totp?back=%2Fadmin%2Fwebmail"
                className="mt-4 inline-block rounded-full border border-royal px-5 py-2 text-sm font-semibold text-royal hover:bg-royal hover:text-cream"
              >
                Turn on 2-step verification
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
