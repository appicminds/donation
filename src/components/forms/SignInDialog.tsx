"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState, type Ref } from "react";
import { Modal } from "@/components/ui/Modal";

// Loaded when the pop-up first opens, so the header stays light on every page.
const DonorSignInForm = dynamic(() => import("./DonorSignInForm").then((m) => m.DonorSignInForm));
const DonorCodeForm = dynamic(() => import("./DonorSignInForm").then((m) => m.DonorCodeForm));

/**
 * Contributor sign-in in a pop-up: the email (or password) form, then the
 * emailed code. A successful sign-in continues to /account. The forms exist
 * only while it is open, so it always starts afresh.
 */
export function SignInDialog({
  ref,
  open,
  onClose,
}: {
  ref: Ref<HTMLDialogElement>;
  open: boolean;
  onClose: () => void;
}) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  // Its own id: the pop-up is on every page, including the account pages with the same forms.
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = box.current?.closest("dialog");
    if (!dialog) return;
    const closed = () => {
      setSentTo(null);
      setEmail("");
      onClose();
    };
    dialog.addEventListener("close", closed);
    return () => dialog.removeEventListener("close", closed);
  }, [onClose]);

  return (
    <Modal
      ref={ref}
      titleId={titleId}
      title={sentTo ? "Enter your sign-in code" : "Contributor sign-in"}
      intro={
        sentTo ? (
          <>
            If <strong className="break-words text-ink">{sentTo}</strong> has an account, we have sent it a 6-digit
            code. It works once and expires in 20 minutes.
          </>
        ) : (
          "Sign in with the email address you used when you honored Comfort to see your payments and receipts."
        )
      }
    >
      <div ref={box}>
        {open && !sentTo && (
          <DonorSignInForm
            labelledBy={titleId}
            email={email}
            autoFocus
            onCodeSent={(to) => {
              setEmail(to);
              setSentTo(to);
            }}
          />
        )}
        {open && sentTo && (
          <div className="space-y-5">
            <DonorCodeForm autoFocus labelledBy={titleId} />
            <button
              type="button"
              onClick={() => setSentTo(null)}
              className="text-left text-sm font-medium text-violet underline underline-offset-4 hover:text-plum"
            >
              Request a new code or use a different email
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
