"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export type DropdownOption<T extends string> = { value: T; label: string };

/**
 * A dropdown in the site's own style, in place of the browser's select. It
 * follows the ARIA "select-only combobox" pattern: focus stays on the button,
 * the arrow keys, Home, End and typing move the highlight, Enter or Space
 * chooses, and Escape or leaving the field closes it unchanged.
 */
export function Dropdown<T extends string>({
  id,
  value,
  options,
  onChange,
  className,
  buttonClassName,
}: {
  /** For the visible label's htmlFor. */
  id: string;
  value: T;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  buttonClassName?: string;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  // Safari does not focus a clicked button, so blur alone cannot close the list.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const show = (index = selected) => {
    setActive(index);
    setOpen(true);
  };
  const choose = (index: number) => {
    setOpen(false);
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    const last = options.length - 1;
    const { key } = e;
    if (key === "Tab") {
      if (open) choose(active);
      return;
    }
    if (key === "Escape") {
      if (open) e.preventDefault();
      setOpen(false);
      return;
    }
    if (key === "Enter" || key === " ") {
      e.preventDefault();
      if (open) choose(active);
      else show();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      e.preventDefault();
      if (!open) show();
      else if (e.altKey && key === "ArrowUp") choose(active);
      else setActive((i) => (key === "ArrowDown" ? Math.min(last, i + 1) : Math.max(0, i - 1)));
    } else if (key === "Home" || key === "End") {
      e.preventDefault();
      show(key === "Home" ? 0 : last);
    } else if (key.length === 1) {
      const text = (e.timeStamp - typed.current.at < 700 ? typed.current.text : "") + key.toLowerCase();
      typed.current = { text, at: e.timeStamp };
      const match = options.findIndex((o) => o.label.toLowerCase().startsWith(text));
      if (match >= 0) show(match);
    }
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        // Firefox still clicks a button when Space is released, which would undo the key press above.
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
        onBlur={() => setOpen(false)}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-full bg-frost pr-5 text-left font-semibold text-heading transition-colors hover:bg-[#d8e2f6]",
          "focus-visible:rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold",
          buttonClassName,
        )}
      >
        <span className="truncate">{options[selected]?.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 10 6"
          className={cn("w-2.5 shrink-0 transition-transform duration-200", open && "rotate-180")}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m1 1 4 4 4-4" />
        </svg>
      </button>
      <ul
        id={listId}
        role="listbox"
        aria-labelledby={id}
        hidden={!open}
        // Keep focus on the button, so its blur does not close the list before the click lands.
        onMouseDown={(e) => e.preventDefault()}
        className="absolute top-full right-0 left-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-card-line bg-white p-1.5 shadow-[0_18px_44px_-16px_#08132c59]"
      >
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === selected}
            onClick={() => choose(i)}
            onPointerMove={() => setActive(i)}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3.5 text-[15px] leading-[1.2] font-medium",
              i === active ? "bg-royal text-white" : "text-heading",
            )}
          >
            {o.label}
            {i === selected && (
              <svg
                aria-hidden="true"
                viewBox="0 0 14 10"
                className={cn("w-3.5 shrink-0", i === active ? "text-gold" : "text-royal")}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m1 5 4 4 8-8" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
