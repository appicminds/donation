"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MemoryForm, PhotoForm } from "@/components/forms/Forms";
import { Button } from "@/components/ui/Button";

/**
 * A button that opens a submission form in a modal. The native <dialog>
 * traps focus and closes on Escape; focus returns to the button. A link to
 * the page with #share opens it straight away.
 */
function ShareDialog({
  label,
  title,
  titleId,
  intro,
  children,
}: {
  label: string;
  title: string;
  /** Id of the dialog heading; the form inside is labelled by it. */
  titleId: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    if (window.location.hash === "#share") open();
    const onHash = () => window.location.hash === "#share" && open();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      if (window.location.hash === "#share") window.history.replaceState(null, "", window.location.pathname);
      buttonRef.current?.focus();
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <Button ref={buttonRef} type="button" onClick={open} arrow aria-haspopup="dialog">
        {label}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-auto max-h-[92dvh] w-[min(40rem,94vw)] overflow-y-auto rounded-3xl bg-ivory p-0 text-ink shadow-2xl backdrop:bg-plum/80 backdrop:backdrop-blur-sm"
      >
        <div className="relative px-5 py-8 sm:px-10 sm:py-10">
          <button
            type="button"
            onClick={close}
            className="absolute top-4 right-4 inline-flex size-11 items-center justify-center rounded-full text-ink/70 hover:bg-ink/5"
          >
            <span className="sr-only">Close</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
            </svg>
          </button>
          <h2 id={titleId} className="pr-10 text-3xl text-ink sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-ink/80">{intro}</p>
          <div className="mt-8">{children}</div>
        </div>
      </dialog>
    </>
  );
}

/** "Share Your Photos": the gallery's photo form in a pop-up. */
export function SharePhotoDialog({ label }: { label: string }) {
  return (
    <ShareDialog
      label={label}
      title="Share a Photograph"
      titleId="share-photo-title"
      intro="Photographs are reviewed by the family before they appear. Please share only photographs you have permission to post."
    >
      <PhotoForm />
    </ShareDialog>
  );
}

/** "Share Your Memory": the tribute form in a pop-up. */
export function ShareMemoryDialog({
  label,
  title,
  intro,
  photosEnabled,
}: {
  label: string;
  title: string;
  intro: string;
  photosEnabled: boolean;
}) {
  return (
    <ShareDialog label={label} title={title} titleId="share-title" intro={intro}>
      <MemoryForm photosEnabled={photosEnabled} />
    </ShareDialog>
  );
}
