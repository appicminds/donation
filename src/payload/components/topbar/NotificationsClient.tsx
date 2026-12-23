"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { AdminNotification } from "../../notifications";
import { Icon } from "../icons";
import { usePopover } from "./usePopover";

type Seen = Record<string, string>;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};

/** What this browser has read: the newest item's time per source, kept per person. */
function useSeen(userKey: string) {
  const storageKey = `ck-admin-notifications:${userKey}`;
  const read = () => {
    try {
      return localStorage.getItem(storageKey) ?? "{}";
    } catch {
      return "{}";
    }
  };
  // The server has no storage, so it renders nothing as read; the browser then applies what it stored.
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const seen = useMemo<Seen>(() => {
    try {
      return JSON.parse(raw) as Seen;
    } catch {
      return {};
    }
  }, [raw]);
  const save = useCallback(
    (next: Seen) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Private mode: the dots just come back next time.
      }
      listeners.forEach((fn) => fn());
    },
    [storageKey],
  );
  return [seen, save] as const;
}

const ago = (iso: string) => {
  const mins = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
};

export function NotificationsClient({ items, userKey }: { items: AdminNotification[]; userKey: string }) {
  const { open, setOpen, close, pos, buttonRef, panelRef } = usePopover();
  const [seen, setSeen] = useSeen(userKey);
  const pathname = usePathname();
  useEffect(() => close(false), [pathname, close]);

  const isUnread = (n: AdminNotification) => !seen[n.key] || seen[n.key]! < n.latestAt;
  const unread = items.filter(isUnread);
  const markRead = (list: AdminNotification[]) =>
    setSeen({ ...seen, ...Object.fromEntries(list.map((n) => [n.key, n.latestAt])) });

  const label = unread.length
    ? `Notifications, ${unread.length} new`
    : items.length
      ? "Notifications"
      : "Notifications, all caught up";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="ck-topbar-icon"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
      >
        <Icon name="bell" size={18} />
        {unread.length > 0 && (
          <span className="ck-topbar-icon__badge" aria-hidden="true">
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </button>
      {open && pos && (
        <div
          ref={panelRef}
          className="ck-popover ck-notifications"
          style={{ top: pos.top, right: pos.right }}
          role="dialog"
          aria-label="Notifications"
        >
          <div className="ck-notifications__head">
            <h2 className="ck-notifications__title">Notifications</h2>
            {unread.length > 0 && (
              <button type="button" className="ck-notifications__mark" onClick={() => markRead(items)}>
                <Icon name="checkAll" size={15} />
                Mark all as read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="ck-notifications__empty">
              <span className="ck-notifications__empty-icon" aria-hidden="true">
                <Icon name="check" size={20} />
              </span>
              <p className="ck-notifications__empty-title">You&rsquo;re all caught up</p>
              <p className="ck-notifications__empty-text">
                Messages to review, contact messages and payment problems will show up here.
              </p>
            </div>
          ) : (
            <ul className="ck-notifications__list">
              {items.map((n) => {
                const fresh = isUnread(n);
                return (
                  <li key={n.key}>
                    <Link
                      href={n.href}
                      prefetch={false}
                      className={`ck-notification ck-notification--${n.tone}${fresh ? " is-unread" : ""}`}
                      onClick={() => markRead([n])}
                    >
                      <span className="ck-notification__icon" aria-hidden="true">
                        <Icon name={n.icon} size={16} />
                      </span>
                      <span className="ck-notification__body">
                        <span className="ck-notification__title">{n.title}</span>
                        <span className="ck-notification__detail">{n.detail}</span>
                        <span className="ck-notification__time">
                          {fresh && <span className="sr-only">New. </span>}
                          Latest {ago(n.latestAt).toLowerCase()}
                        </span>
                      </span>
                      {fresh && <span className="ck-notification__dot" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="ck-notifications__foot">
            <Link href="/admin" prefetch={false} className="ck-notifications__all">
              Open the dashboard
              <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
