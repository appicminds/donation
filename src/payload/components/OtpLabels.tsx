"use client";

import { useEffect } from "react";

/**
 * Gives payload-totp's code inputs accessible names.
 *
 * The plugin renders one visually hidden field (for the browser's one-time-code
 * autofill) and a box per digit, none of them labelled, so screen readers
 * announce six unnamed text fields. Labelling them from outside keeps the
 * plugin untouched; the observer catches the inputs whenever the plugin's
 * views mount, including after client-side navigation.
 */
export function OtpLabels() {
  useEffect(() => {
    const label = () => {
      if (!document.querySelector('input[autocomplete="one-time-code"]')) return;
      for (const el of document.querySelectorAll<HTMLInputElement>(
        'input[autocomplete="one-time-code"]:not([aria-label])',
      )) {
        el.setAttribute("aria-label", "One-time code");
      }
      for (const group of document.querySelectorAll<HTMLElement>('div:has(> input[maxlength="1"])')) {
        const boxes = group.querySelectorAll<HTMLInputElement>(':scope > input[maxlength="1"]');
        if (group.getAttribute("role") !== "group") {
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", `${boxes.length}-digit code`);
        }
        boxes.forEach((box, i) => {
          if (!box.hasAttribute("aria-label")) {
            box.setAttribute("aria-label", `Digit ${i + 1} of ${boxes.length}`);
          }
        });
      }
    };
    label();
    // At most once a frame: the observer also sees every change elsewhere in the admin.
    let frame = 0;
    const observer = new MutationObserver(() => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          label();
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
