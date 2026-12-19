import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/**
 * Figma brand lockup. Header: 34px flower icon, 23px serif with a gold italic
 * "Memorial Fund". Footer: 28px serif with a gold-gradient italic, no icon.
 */
export function BrandMark({ className, variant = "header" }: { className?: string; variant?: "header" | "footer" }) {
  const header = variant === "header";
  return (
    <Link href="/" className={cn("group flex items-center gap-3 text-white", className)}>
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
