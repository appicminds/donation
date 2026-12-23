"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MemoryForm, PhotoForm } from "@/components/forms/Forms";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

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

  useEffect(() => {
    if (window.location.hash === "#share") open();
    // From the event, not the address bar: a pop-up closed just before may still be clearing that.
    const onHash = (e: HashChangeEvent) => new URL(e.newURL).hash === "#share" && open();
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
      <Modal ref={dialogRef} title={title} titleId={titleId} intro={intro}>
        {children}
      </Modal>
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
