import Link from "next/link";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Bloom } from "./Bloom";

export function BrandMark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3 text-white", className)}>
      <Bloom className="size-10 shrink-0 transition-transform duration-500 group-hover:rotate-12" />
      <span className="font-display text-lg leading-[1.05] font-semibold whitespace-nowrap sm:text-xl">
        Comfort Kwaw
        <span className="block">Memorial Fund</span>
      </span>
      <span className="sr-only">: {site.name} home</span>
    </Link>
  );
}
