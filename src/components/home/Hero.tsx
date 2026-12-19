import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Dove, StarLily } from "@/components/ui/Decor";
import { portrait, site } from "@/content/site";

/** Homepage Section 1: Hero, "Forever Comfort" (PRD §7.1). Centred title over an arched portrait. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-hero text-white">
      <Dove className="absolute top-[30%] left-[2%] hidden w-28 -rotate-6 opacity-90 lg:block xl:w-36" />
      <StarLily className="absolute right-0 bottom-[22%] hidden w-16 rotate-[-20deg] opacity-90 lg:block xl:w-20" />

      <div className="relative mx-auto max-w-[88rem] px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-20">
        <div className="animate-fade-up text-center">
          <p className="eyebrow text-gold-light">In Loving Memory of Comfort Kwaw</p>
          <h1
            id="hero-title"
            className="mt-4 text-[clamp(4.25rem,15vw,10.5rem)] leading-[0.9] tracking-[-0.01em] text-white"
          >
            Forever <em className="text-gold-gradient pr-[0.06em] italic">Comfort</em>
          </h1>
        </div>

        <div className="mt-10 grid items-end gap-10 lg:mt-12 lg:grid-cols-[1fr_minmax(0,22rem)_1fr] lg:gap-10 xl:grid-cols-[1fr_25rem_1fr] xl:gap-14">
          {/* Arched portrait with a fine gold outline offset around it. */}
          <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-sm lg:order-2 lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-t-full rounded-b-2xl border border-gold-strong/70 sm:-inset-4"
            />
            <div className="relative overflow-hidden rounded-t-full rounded-b-xl bg-royal-deep shadow-[0_30px_60px_-20px_rgb(10_10_80/0.6)]">
              <Image
                src={portrait.src}
                alt={portrait.alt}
                width={portrait.width}
                height={portrait.height}
                // Next 16: `priority` is deprecated; mark the hero portrait as the urgent (LCP) image instead.
                fetchPriority="high"
                loading="eager"
                sizes="(min-width: 1024px) 26rem, 90vw"
                className="aspect-[4/5] w-full object-cover object-[50%_25%]"
              />
            </div>
          </div>

          <div className="text-center lg:order-1 lg:pb-2 lg:text-left">
            <p className="flex items-center justify-center gap-5 font-display text-3xl text-gold-light italic lg:justify-start">
              An Eternal Legacy
              <span aria-hidden="true" className="hidden h-px flex-1 bg-gold/70 lg:block" />
            </p>
            <p className="mx-auto mt-5 max-w-md text-base text-white/90 sm:text-lg lg:mx-0">
              Her love remains in our hearts. Her kindness lives in our memories. Her legacy continues through
              generations.
            </p>
            {/* Client brief §1: Discover Her Story, Share a Memory, Honor Her Legacy. */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <ButtonLink href={site.primaryCta.href} arrow>
                {site.primaryCta.label}
              </ButtonLink>
              <ButtonLink href="/tributes#share" variant="outline-light">
                Share a Memory
              </ButtonLink>
              <ButtonLink href="/her-life" variant="outline-light">
                Discover Her Story
              </ButtonLink>
            </div>
          </div>

          <figure className="text-center lg:order-3 lg:pb-2 lg:pl-6 lg:text-left">
            <span aria-hidden="true" className="block font-display text-6xl leading-none text-gold-strong">
              “
            </span>
            <blockquote className="-mt-3 font-display text-4xl leading-[1.15] text-white italic xl:text-[2.75rem]">
              <p>
                Forever Comfort.
                <br />
                Forever loved.
                <br />
                Forever remembered.
              </p>
            </blockquote>
          </figure>
        </div>
      </div>
    </section>
  );
}
