"use client";

import { useActionState } from "react";
import { saveSettings, type SettingsState } from "@/lib/mail/actions";

export function SettingsForm({ displayName, signature }: { displayName: string; signature: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  return (
    <form action={action} className="mt-8 space-y-6">
      <div>
        <label htmlFor="displayName" className="block text-sm font-medium">
          Name shown to recipients
        </label>
        <p className="text-xs text-heading/60">For example “Ama Kwaw” or “Comfort Kwaw Memorial Fund”.</p>
        <input
          id="displayName"
          name="displayName"
          defaultValue={displayName}
          maxLength={100}
          className="mt-2 w-full rounded-lg border border-[#16164f]/20 px-3 py-2 text-sm outline-none focus:border-violet focus:ring-2 focus:ring-violet/20"
        />
      </div>
      <div>
        <label htmlFor="signature" className="block text-sm font-medium">
          Signature
        </label>
        <p className="text-xs text-heading/60">Added to the end of every new message, reply and forward.</p>
        <textarea
          id="signature"
          name="signature"
          defaultValue={signature}
          rows={5}
          maxLength={2000}
          className="mt-2 w-full rounded-lg border border-[#16164f]/20 px-3 py-2 text-sm outline-none focus:border-violet focus:ring-2 focus:ring-violet/20"
        />
      </div>
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-royal px-6 py-2 text-sm font-semibold text-cream hover:bg-[#1b1b66] disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        {state.ok && (
          <span role="status" className="text-sm text-emerald-700">
            Saved.
          </span>
        )}
        {state.error && (
          <span role="alert" className="text-sm text-red-700">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
