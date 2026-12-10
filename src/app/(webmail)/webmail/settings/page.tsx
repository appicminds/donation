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
        <p className="mt-1 text-sm text-ink/70">
          Your address: <strong>{senderOf(s.user)?.email ?? "not set yet (ask a super admin)"}</strong>
        </p>
        <SettingsForm
          displayName={s.user.mailbox?.displayName ?? s.user.name ?? ""}
          signature={s.user.mailbox?.signature ?? ""}
        />
      </div>
    </div>
  );
}
