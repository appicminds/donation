"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "../icons";
import { usePopover } from "./usePopover";

type Props = { name: string; initials: string; role: string; email: string };

export function AccountMenuClient({ name, initials, role, email }: Props) {
  const { open, setOpen, close, pos, buttonRef, panelRef } = usePopover();
  const pathname = usePathname();

  // Close after navigating (e.g. to Settings).
  useEffect(() => close(false), [pathname, close]);

  // Move focus into the menu when it opens.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [open, panelRef]);

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(panelRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="ck-avatar-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen(!open)}
      >
        <span className="ck-avatar" aria-hidden="true">
          {initials}
        </span>
      </button>
      {open && pos && (
        <div
          ref={panelRef}
          className="ck-popover ck-account-menu"
          style={{ top: pos.top, right: pos.right }}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKey}
        >
          <div className="ck-account-menu__who">
            <span className="ck-avatar ck-avatar--lg" aria-hidden="true">
              {initials}
            </span>
            <span className="ck-account-menu__text">
              <span className="ck-account-menu__name">{name}</span>
              <span className="ck-account-menu__email">{email}</span>
              <span className="ck-account-menu__role">{role}</span>
            </span>
          </div>
          <div className="ck-account-menu__items">
            <Link href="/admin/account" prefetch={false} role="menuitem" className="ck-menu-item">
              <Icon name="settings" size={16} />
              Settings
            </Link>
            {/* Payload's logout page signs out, then returns to the sign-in page. Never prefetched. */}
            <Link href="/admin/logout" prefetch={false} role="menuitem" className="ck-menu-item ck-menu-item--danger">
              <Icon name="logout" size={16} />
              Log out
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
