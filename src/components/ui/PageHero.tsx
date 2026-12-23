import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CurvedDivider } from "./CurvedDivider";
import { FloralAccent } from "./FloralAccent";

/** Dark opening band used by inner pages, matching the homepage hero. */
export function PageHero({
  eyebrow,
  title,
  straight = false,
  children,
}: {
  eyebrow?: string;
  title: string;
  /** End in a straight edge instead of the curve. */
  straight?: boolean;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="page-title" className="relative overflow-hidden bg-hero text-white">
      <FloralAccent className="absolute -right-4 bottom-10 hidden w-28 opacity-60 sm:block" />
      <div
        className={cn(
          "mx-auto max-w-site px-4 pt-16 text-center sm:px-6 sm:pt-20 lg:px-8",
          straight ? "pb-16 sm:pb-20" : "pb-10",
        )}
      >
        {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
        <h1 id="page-title" className="mt-3 text-5xl sm:text-6xl">
          {title}
        </h1>
        {children && <div className="mx-auto mt-5 max-w-2xl text-lg text-white/85">{children}</div>}
      </div>
      {!straight && <CurvedDivider />}
    </section>
  );
}
