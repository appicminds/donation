"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";

export type PreviewMessage = {
  heading: string;
  body: string;
  photoId: number | string | null;
  status: string | null;
  receivedAt: string | null;
  details: [string, string][];
};

/** The Preview button and its pop-up. The native <dialog> traps focus and closes on Escape. */
export function MessagePreview({ message, href, action }: { message: PreviewMessage; href: string; action: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [photo, setPhoto] = useState<{ url: string } | "failed" | null>(null);
  const close = () => dialogRef.current?.close();

  const open = async () => {
    dialogRef.current?.showModal();
    if (message.photoId === null || (photo && photo !== "failed")) return;
    // Looked up only when needed: visitor photos are private and served to signed-in staff.
    try {
      const res = await fetch(`/api/media/${message.photoId}?depth=0`, { credentials: "include" });
      const data = res.ok ? await res.json() : null;
      // Same-origin path only, so it works whatever address the admin is opened on.
      setPhoto(data?.url ? { url: new URL(data.url, window.location.origin).pathname } : "failed");
    } catch {
      setPhoto("failed");
    }
  };

  return (
    <>
      <button type="button" className="ck-preview-button" onClick={open} aria-haspopup="dialog">
        Preview
      </button>
      <dialog
        ref={dialogRef}
        className="ck-dialog"
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="ck-dialog__panel">
          <header className="ck-dialog__header">
            <h2 id={titleId}>{message.heading}</h2>
            <button type="button" className="ck-dialog__close" onClick={close} aria-label="Close preview">
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          <p className="ck-dialog__meta">
            {message.status && <strong>{message.status.replace(/_/g, " ")}</strong>}
            {message.receivedAt &&
              ` · Received ${new Date(message.receivedAt).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}`}
          </p>
          <blockquote className="ck-dialog__message">{message.body}</blockquote>
          {photo && photo !== "failed" && (
            // eslint-disable-next-line @next/next/no-img-element -- private file that needs the staff session
            <img className="ck-dialog__photo" src={photo.url} alt="Photograph sent with this message" />
          )}
          {message.photoId !== null && photo === null && <p className="ck-dialog__meta">Loading photograph…</p>}
          {photo === "failed" && <p className="ck-dialog__meta">The photograph could not be loaded.</p>}
          <dl className="ck-dialog__details">
            {message.details.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <footer className="ck-dialog__actions">
            {/* Close first: Next.js keeps the list page alive, and an open modal would block the next page. */}
            <Link className="btn btn--style-primary btn--size-medium" href={href} onClick={close}>
              {action}
            </Link>
            <button type="button" className="btn btn--style-secondary btn--size-medium" onClick={close}>
              Close
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
