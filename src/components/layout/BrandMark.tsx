import Link from "next/link";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Bloom } from "./Bloom";

export function BrandMark({ className, icon = true }: { className?: string; icon?: boolean }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3 text-white", className)}>
      {icon && <Bloom className="size-8 shrink-0 transition-transform duration-500 group-hover:rotate-12 sm:size-10" />}
      <span className="font-display text-xl leading-none whitespace-nowrap min-[400px]:text-2xl sm:text-3xl">
        Comfort Kwaw <em className="text-gold-strong italic">Memorial Fund</em>
      </span>
      <span className="sr-only">: {site.name} home</span>
    </Link>
  );
}
