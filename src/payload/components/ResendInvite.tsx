"use client";

import { toast, useAuth, useDocumentInfo, useFormFields } from "@payloadcms/ui";
import { useState } from "react";

/** On a user's page: super admins can email a fresh set-password link to the person's personal address. */
export function ResendInvite() {
  const { id } = useDocumentInfo();
  const { user } = useAuth<{ roles?: string[] }>();
  const personalEmail = useFormFields(([fields]) => fields.personalEmail?.initialValue as string | undefined);
  const [busy, setBusy] = useState(false);

  if (!id || !user?.roles?.includes("super_admin")) return null;

  const send = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/users/${id}/resend-invite`, { method: "POST", credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) toast.success(`A new set-password link was sent to ${data.personalEmail}.`);
      else toast.error(data?.errors?.[0]?.message ?? "Could not send the link.");
    } catch {
      toast.error("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ margin: "0 0 24px" }}>
      <button
        type="button"
        className="btn btn--style-secondary btn--size-small"
        onClick={send}
        disabled={busy || !personalEmail}
        style={{ margin: 0 }}
      >
        {busy ? "Sending…" : "Send set-password link"}
      </button>
      <p style={{ margin: "8px 0 0", fontSize: 13, color: "var(--theme-elevation-500)" }}>
        {personalEmail
          ? `Emails a link valid for 7 days to ${personalEmail}. Use it if the person lost their first link or forgot their password.`
          : "Add a personal email above and save, then you can send a set-password link."}
      </p>
    </div>
  );
}
