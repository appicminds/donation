"use client";

import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/**
 * The brand logo (white version, for the indigo header and footer), linking to
 * the home page from every page. Header: 44px tall (38px on small phones).
 * Footer: 60px.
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
    <Link href="/" onClick={handleClick} className={cn("group flex shrink-0 items-center", className)}>
      <Image
        src="/brand/logo-white.webp"
        alt=""
        width={1200}
        height={285}
        unoptimized
        priority={header}
        className={cn("w-auto", header ? "h-[38px] min-[400px]:h-[44px]" : "h-[60px]")}
      />
      <span className="sr-only">{site.name} home</span>
    </Link>
  );
}
