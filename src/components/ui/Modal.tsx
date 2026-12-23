"use client";

import { useRef, type ReactNode, type Ref } from "react";

/**
 * The site's pop-up panel. The native <dialog> traps focus and closes on
 * Escape; a click outside the panel closes it too. Open it with showModal().
 */
export function Modal({
  ref,
  title,
  titleId,
  intro,
  children,
}: {
  ref: Ref<HTMLDialogElement>;
  title: string;
  /** Id of the heading; a form inside can be labelled by it. */
  titleId: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => closeRef.current?.closest("dialog")?.close();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto max-h-[92dvh] w-[min(40rem,94vw)] overflow-y-auto rounded-[20px] bg-white p-0 text-ink shadow-2xl backdrop:bg-heading/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative px-5 py-8 sm:px-10 sm:py-10">
        <button
          ref={closeRef}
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
        {intro && <p className="mt-3 text-ink/80">{intro}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </dialog>
  );
}
