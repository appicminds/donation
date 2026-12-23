"use client";

import { useDocumentInfo, useForm, useFormModified, useFormProcessing } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { useState } from "react";

/**
 * Settings page save bar (Clerk, Klaviyo, Shopify on Mobbin): nothing until
 * something changes, then "Unsaved changes" with Discard and Save changes at
 * the foot of the screen. It drives Payload's own form, so validation, the
 * success toast and the leave-without-saving prompt all still apply.
 * Rendered as a UI field of Users; shown only on /admin/account (staff edit
 * pages keep Payload's Save button).
 */
export function SaveBar() {
  const pathname = usePathname();
  const modified = useFormModified();
  const processing = useFormProcessing();
  const { submit, reset, setModified } = useForm();
  const { savedDocumentData, initialData } = useDocumentInfo();
  const [discarding, setDiscarding] = useState(false);

  if (!pathname?.replace(/\/$/, "").endsWith("/admin/account") || !modified) return null;

  const discard = async () => {
    setDiscarding(true);
    try {
      await reset(savedDocumentData ?? initialData);
      setModified(false);
    } finally {
      setDiscarding(false);
    }
  };

  return (
    <div className="ck-savebar" role="region" aria-label="Unsaved changes">
      <span className="ck-savebar__text">
        <span className="ck-savebar__dot" aria-hidden="true" />
        Unsaved changes
      </span>
      <button type="button" className="ck-savebar__discard" onClick={discard} disabled={processing || discarding}>
        Discard
      </button>
      <button
        type="button"
        className="ck-savebar__save"
        onClick={() => void submit()}
        disabled={processing || discarding}
      >
        {processing ? "Saving…" : "Save changes"}
      </button>
    </div>
  );
}
