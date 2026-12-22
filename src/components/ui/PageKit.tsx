import Image from "next/image";
import type { ReactNode } from "react";
import { splitTitle, type AccentSplit } from "@/components/ui/AccentTitle";
import { cn } from "@/lib/cn";

/**
 * Building blocks for the inner story pages, taken from the home page's
 * Figma sections (indigo bands with light rays, gold accents, the arched
 * portrait, Instrument Serif headings), so every page reads as one site.
 */

/** The home page's 1400px frame container. */
export const frame = "relative mx-auto max-w-figma px-4 sm:px-6 lg:px-10";

/** Section heading size used across the home page. */
export const h2Big = "font-display text-[clamp(2.75rem,5vw,4.5rem)] leading-[1.02] text-ink";

export type KitPhoto = { src: string; width: number; height: number; alt: string };

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow-figma text-label", className)}>{children}</p>;
}

/** A heading whose last part turns italic in the accent colour. */
export function Accent({
  text,
  split,
  className = "text-violet",
}: {
  text: string;
  split: AccentSplit;
  className?: string;
}) {
  const [lead, accent] = splitTitle(text, split);
  if (!accent) return <>{lead}</>;
  return (
    <>
      {lead} <em className={cn("italic", className)}>{accent}</em>
    </>
  );
}

/** The Figma white dove, cropped the way the home page crops it. Callers set its position. */
export function Dove({ className, sizes = "160px" }: { className: string; sizes?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none overflow-hidden", className)}>
      <Image
        src="/images/figma/white-dove.png"
        alt=""
        width={1402}
        height={1122}
        sizes={sizes}
        className="absolute top-[-7.9%] left-[-22.62%] h-[115.08%] w-[144.83%] max-w-none"
      />
    </div>
  );
}

/** Delicate lilac sprig, as on the home page. */
export function Sprig({ className }: { className: string }) {
  return (
    <Image
      src="/images/figma/lilac-sprig.png"
      alt=""
      aria-hidden="true"
      width={1161}
      height={1354}
      sizes="153px"
      className={cn("pointer-events-none absolute h-[179px] w-[153px] object-cover opacity-40", className)}
    />
  );
}

/** Photograph in the home hero's arch: a fine gold frame with a 14px inset. */
export function ArchPhoto({
  photo,
  priority,
  sizes = "(min-width: 1024px) 420px, 88vw",
  className,
}: {
  photo: KitPhoto;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-t-[240px] rounded-b-[8px] border border-gold p-[14px]", className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        {...(priority ? { fetchPriority: "high" as const, loading: "eager" as const } : {})}
        sizes={sizes}
        className="aspect-[4/5] w-full rounded-t-[226px] rounded-b-[4px] bg-white object-cover"
      />
    </div>
  );
}

/**
 * Opening band for a story page: the title on the left, a photograph in the
 * gold arch on the right, on the same indigo and light rays as the home hero.
 */
export function SplitHero({
  eyebrow,
  title,
  split,
  photo,
  children,
}: {
  eyebrow: string;
  title: string;
  split: AccentSplit;
  photo: KitPhoto;
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby="page-title"
      className="relative overflow-hidden bg-glow rays text-cream [--rays-pos:center_top] [--rays-size:auto_1056px]"
    >
      <Dove className="absolute bottom-10 left-[46%] hidden h-[90px] w-[90px] opacity-40 lg:block" sizes="130px" />
      <div
        className={cn(frame, "grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-20")}
      >
        <div className="animate-fade-up">
          <p className="eyebrow-figma text-gold">{eyebrow}</p>
          <h1 id="page-title" className="mt-5 font-display text-[clamp(3.25rem,7vw,6rem)] leading-[0.98] text-white">
            <Accent text={title} split={split} className="pr-[0.04em] text-gold" />
          </h1>
          {children && <div className="mt-8 max-w-xl">{children}</div>}
        </div>
        <figure className="mx-auto w-full max-w-[420px]">
          <ArchPhoto photo={photo} priority />
        </figure>
      </div>
    </section>
  );
}

/** Italic gold lead line set off by a gold rule. */
export function RuledLead({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-2 border-gold/80 pl-5 font-display text-[clamp(1.5rem,2.4vw,1.85rem)] leading-[1.3] text-gold italic">
      {children}
    </p>
  );
}

/** A large italic quotation on the indigo band, with the dove above it. */
export function QuoteBand({ quote, caption, label }: { quote: string; caption?: string; label?: string }) {
  return (
    <section
      aria-label={label ?? "Quotation"}
      className="relative overflow-hidden bg-glow rays py-20 text-cream sm:py-28 [--rays-pos:71.6%_0] [--rays-size:112.92%_111.38%]"
    >
      <div className={cn(frame, "flex flex-col items-center text-center")}>
        <Dove className="relative h-[72px] w-[72px] opacity-80" sizes="104px" />
        <blockquote className="mt-8 max-w-[1000px] font-display text-[clamp(2.25rem,4.6vw,4rem)] leading-[1.1] italic">
          <p>{quote}</p>
        </blockquote>
        {caption && <p className="mt-8 max-w-2xl text-[19px] leading-[30px] text-mist">{caption}</p>}
      </div>
    </section>
  );
}

/**
 * The coloured invitation strip that sits at the top of the Gallery and
 * Tributes pages; its button opens the submission form in a pop-up.
 */
export function ShareStrip({
  eyebrow,
  title,
  titleId,
  body,
  children,
}: {
  eyebrow: string;
  title: string;
  titleId: string;
  body: string;
  /** The button, or a notice while submissions are closed. */
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-site px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <section
        id="share"
        aria-labelledby={titleId}
        className="relative scroll-mt-28 overflow-hidden rounded-3xl bg-glow rays px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10"
      >
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow-figma text-label-honor">{eyebrow}</p>
            <h2 id={titleId} className="mt-2 text-3xl sm:text-4xl">
              {title}
            </h2>
            <p className="mt-3 text-mist">{body}</p>
          </div>
          <div className="shrink-0">{children}</div>
        </div>
      </section>
    </div>
  );
}

/** Shown in the strip while submissions are closed. */
export function StripNotice({ children }: { children: ReactNode }) {
  return <p className="rounded-full bg-white/10 px-5 py-3 text-sm text-white/90">{children}</p>;
}
