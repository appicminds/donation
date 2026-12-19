import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { portrait } from "@/content/site";

/** Figma star lily (96 × 128 SVG) inside its rotated bounding box. */
function HeroLily() {
  return (
    <div
      aria-hidden="true"
      className="absolute right-[-45.99px] bottom-[247.39px] hidden h-[157.757px] w-[143.97px] items-center justify-center lg:flex"
    >
      <Image
        src="/images/figma/star-lily.svg"
        alt=""
        width={96}
        height={128}
        unoptimized
        className="max-w-none flex-none rotate-[-27.26deg]"
      />
    </div>
  );
}

/**
 * Homepage Section 1: Hero, "Forever Comfort" (PRD §7.1), built to Figma node 18:150.
 * The band continues the header's glow and light rays, so the two read as one frame.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-glow rays text-cream [--glow-y:calc(var(--header-h)*-1)] [--rays-pos:center_calc(var(--header-h)*-1)] [--rays-size:auto_1056px]"
    >
      {/* Figma: white dove, 125 × 126 at (27, 356) of the frame, 60% opacity. */}
      <div
        aria-hidden="true"
        className="absolute top-[calc(356px-var(--header-h))] left-[27px] hidden h-[125.9px] w-[125px] overflow-hidden opacity-60 lg:block"
      >
        <Image
          src="/images/figma/white-dove.png"
          alt=""
          width={1402}
          height={1122}
          sizes="181px"
          className="absolute top-[-7.9%] left-[-22.62%] h-[115.08%] w-[144.83%] max-w-none"
        />
      </div>

      {/* The Figma file stacks two copies of the lily in the same place. */}
      <HeroLily />
      <HeroLily />

      <div className="relative mx-auto max-w-figma px-4 py-16 sm:px-6 lg:px-10">
        <p className="text-center text-[13px] leading-[1.2] tracking-[0.24em] text-label-blue uppercase sm:text-[15px]">
          In loving memory of Comfort Kwaw
        </p>
        <h1
          id="hero-title"
          className="pt-[18px] text-center text-[clamp(4rem,12vw,10.8rem)] leading-[0.92] tracking-[-0.02em] whitespace-nowrap text-white"
        >
          Forever <em className="text-gold-gradient pr-[0.04em] italic">Comfort</em>
        </h1>

        <div className="mt-10 grid gap-12 lg:mt-[53.5px] lg:grid-cols-[1fr_minmax(0,441px)_1fr] lg:items-end lg:gap-10 xl:gap-14">
          {/* Arched portrait: 1px pale-gold frame with 14px inset, 240px top radius. */}
          <figure className="mx-auto w-full max-w-[441px] lg:order-2">
            <div className="rounded-t-[240px] rounded-b-[8px] border border-[#fff4d6] p-[14px]">
              <Image
                src={portrait.src}
                alt={portrait.alt}
                width={portrait.width}
                height={portrait.height}
                // Next 16: `priority` is deprecated; mark the hero portrait as the urgent (LCP) image instead.
                fetchPriority="high"
                loading="eager"
                sizes="(min-width: 1024px) 411px, 90vw"
                className="aspect-[411.02/513.77] w-full rounded-t-[226px] rounded-b-[4px] bg-white object-cover"
              />
            </div>
          </figure>

          <div className="flex flex-col gap-6 lg:order-1 lg:max-w-[383.48px]">
            <p className="flex items-center gap-5 font-display text-[28px] leading-[1.3] text-label-blue italic">
              An Eternal Legacy
              <span aria-hidden="true" className="h-px flex-1 bg-label-blue" />
            </p>
            <p className="text-[19px] leading-[30px] text-cream">
              Her love remains in our hearts. Her kindness lives in our memories. Her legacy continues through
              generations.
            </p>
            <div className="flex flex-wrap gap-[13px] lg:flex-nowrap">
              <ButtonLink href="/honor" arrow>
                Honor Comfort Kwaw
              </ButtonLink>
              <ButtonLink href="/tributes#share" variant="outline-light">
                Share a Memory
              </ButtonLink>
            </div>
          </div>

          <div className="flex flex-col items-start gap-[14px] lg:order-3 lg:w-[331px]">
            <span
              aria-hidden="true"
              className="text-gold-gradient block h-4 overflow-visible font-display text-[96px] leading-[1.3] [text-box:trim-both_cap_alphabetic]"
            >
              “
            </span>
            <blockquote className="font-display text-[clamp(2.25rem,3.08vw,2.7708rem)] leading-[1.18] whitespace-nowrap text-cream italic">
              <p>
                Forever Comfort.
                <br />
                Forever loved.
                <br />
                Forever remembered.
              </p>
            </blockquote>
            <ButtonLink href="/her-life" variant="outline-light">
              Discover Her Story
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
