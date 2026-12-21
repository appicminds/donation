"use client";

import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/**
 * Figma brand lockup, linking to the home page from every page. Header: 34px
 * flower icon, 23px serif with a gold italic "Memorial Fund". Footer: 28px
 * serif with a gold-gradient italic, no icon.
 *
 * On the home page itself a plain click scrolls back to the top (a link to
 * the current page would otherwise do nothing) and drops any #fragment.
 */
export function BrandMark({
  className,
  variant = "header",
  onClick,
}: {
  className?: string;
  variant?: "header" | "footer";
  onClick?: () => void;
}) {
  const header = variant === "header";

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.();
    const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    // Read at click time, not while rendering: pages with variable addresses can't know it up front.
    if (window.location.pathname !== "/" || !plain) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    if (window.location.hash || window.location.search) window.history.replaceState(null, "", "/");
  };

  return (
    <Link href="/" onClick={handleClick} className={cn("group flex items-center gap-3 text-white", className)}>
      {header && (
        <Image src="/images/figma/logo-icon.svg" alt="" width={34} height={34} unoptimized className="shrink-0" />
      )}
      <span
        className={cn(
          "font-display whitespace-nowrap",
          header ? "text-[20px] leading-[23px] min-[400px]:text-[23px]" : "text-[28px] leading-[30.8px] text-cream",
        )}
      >
        Comfort Kwaw <em className={cn("italic", header ? "text-[#eacb8a]" : "text-gold-gradient")}>Memorial Fund</em>
      </span>
      <span className="sr-only">: {site.name} home</span>
    </Link>
  );
}
