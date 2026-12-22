import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Accent, Dove, Eyebrow, SplitHero, Sprig, frame, h2Big } from "@/components/ui/PageKit";
import { memorialFundPage } from "@/content/copy";
import { galleryPhotos } from "@/content/gallery";
import { portrait, site } from "@/content/site";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "The Memorial Fund", description: memorialFundPage.about[0] };

/** Line icons for the six objectives, in the order of `purpose.objectives`. */
const ICONS: ReactNode[] = [
  // Life story, photographs and records: an open book.
  <path
    key="a"
    d="M4 6.5c2.8-1.2 5.5-1.2 8 .5 2.5-1.7 5.2-1.7 8-.5V19c-2.8-1.2-5.5-1.2-8 .5-2.5-1.7-5.2-1.7-8-.5V6.5ZM12 7v12.5"
  />,
  // Commemorative activities: a candle.
  <path key="b" d="M9.5 10h5v10h-5zM12 10V8M12 3.5c1.4 1.4 1.4 3 0 4.5-1.4-1.5-1.4-3.1 0-4.5ZM7 20h10" />,
  // Lasting memorials: a memorial stone.
  <path key="c" d="M7 20V9a5 5 0 0 1 10 0v11M5 20h14M10 12h4M10 15h4" />,
  // Teachings, values and family history: a scroll.
  <path
    key="d"
    d="M7 4h10a2 2 0 0 1 2 2v1h-4M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7M7 4a2 2 0 0 1 2 2v12M11 10h4M11 13h4"
  />,
  // Future legacy initiatives: a seedling.
  <path
    key="e"
    d="M12 20v-8M12 12c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6ZM12 14c0-2.8-2-4.8-5-4.8 0 2.8 2 4.8 5 4.8ZM7 20h10"
  />,
  // Long-term administration: a shield.
  <path key="f" d="M12 3.5 5 6v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6l-7-2.5ZM9 12l2 2 4-4" />,
];

/**
 * The Memorial Fund (client notes §4–6). Describes the fund in the family's
 * words only; it is not presented as a registered charity. Laid out like the
 * home page: an arched photo hero, the fund's story beside her portrait, its
 * guiding principles on the indigo band and the purposes as a card grid.
 */
export default function MemorialFundPage() {
  const { purpose } = memorialFundPage;
  const pillars = [
    { title: "Our Mission", text: memorialFundPage.mission },
    { title: "Our Vision", text: memorialFundPage.vision },
    { title: "Our Commitment", text: memorialFundPage.commitment },
  ];
  const promises = memorialFundPage.subtitle.split(/(?<=\.)\s+/);
  const garden = galleryPhotos.find((p) => p.id === "garden") ?? galleryPhotos[0];

  return (
    <>
      <SplitHero
        eyebrow={memorialFundPage.eyebrow}
        title={memorialFundPage.title}
        split={2}
        photo={{ src: portrait.src, width: portrait.width, height: portrait.height, alt: portrait.alt }}
      >
        <ul className="space-y-3">
          {promises.map((p) => (
            <li
              key={p}
              className="flex items-center gap-4 font-display text-[clamp(1.5rem,2.4vw,1.85rem)] text-gold italic"
            >
              <span aria-hidden="true" className="h-px w-10 bg-gold/70" />
              {p}
            </li>
          ))}
        </ul>
      </SplitHero>

      {/* About the fund, beside a family photograph. */}
      <section aria-labelledby="about-title" className="relative overflow-hidden bg-white py-20 sm:py-[100px]">
        <Sprig className="top-20 right-[-20px] hidden -scale-x-100 sm:block" />
        <div className={cn(frame, "grid items-center gap-14 lg:grid-cols-[minmax(0,480px)_1fr] lg:gap-20")}>
          <figure className="relative mx-auto w-full max-w-[480px]">
            <Image
              src={garden.src}
              alt={garden.alt}
              width={garden.width}
              height={garden.height}
              sizes="(min-width: 1024px) 480px, 90vw"
              className="aspect-[480/540] w-full rounded-[14px] object-cover"
            />
            <figcaption
              aria-hidden="true"
              className="absolute bottom-10 left-[-8px] rounded-[10px] bg-violet px-5 py-3 font-display text-[26px] leading-[1.3] text-gold italic sm:left-[-28px]"
            >
              In loving memory
            </figcaption>
          </figure>
          <div className="flex flex-col items-start">
            <Eyebrow>{memorialFundPage.aboutEyebrow}</Eyebrow>
            <h2 id="about-title" className={cn(h2Big, "mt-5")}>
              <Accent text={memorialFundPage.aboutTitle} split={1} />
            </h2>
            <p className="mt-7 font-display text-[clamp(1.5rem,2.4vw,1.85rem)] leading-[1.35] text-navy italic">
              {memorialFundPage.about[0]}
            </p>
            <div className="mt-6 space-y-5 text-[18px] leading-[30px] text-body">
              {memorialFundPage.about.slice(1, 3).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Vision statement, then mission, vision and commitment. */}
      <section
        aria-labelledby="pillars-title"
        className="relative overflow-hidden bg-glow rays py-20 text-cream sm:py-[100px] [--rays-pos:71.6%_0] [--rays-size:112.92%_111.38%]"
      >
        <Dove className="absolute top-10 right-10 hidden h-[110px] w-[110px] opacity-40 lg:block" sizes="160px" />
        <div className={frame}>
          <p className="eyebrow-figma text-center text-gold">{memorialFundPage.pillarsEyebrow}</p>
          <h2 id="pillars-title" className="sr-only">
            Mission, vision and commitment
          </h2>
          <blockquote className="mx-auto mt-8 max-w-[1000px] text-center font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.2] italic">
            <p>{memorialFundPage.about[3]}</p>
          </blockquote>
          <div className="mt-16 h-px bg-cream/20" />
          <ul className="grid gap-10 pt-12 md:grid-cols-3 md:gap-12">
            {pillars.map((p, i) => (
              <li key={p.title}>
                <span aria-hidden="true" className="font-display text-5xl text-gold italic">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 font-display text-4xl text-white">{p.title}</h3>
                <p className="mt-4 text-[18px] leading-[30px] text-mist">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How contributions support her legacy. */}
      <section aria-labelledby="purpose-title" className="relative overflow-hidden bg-ivory py-20 sm:py-[100px]">
        <div className={frame}>
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>{purpose.eyebrow}</Eyebrow>
            <h2 id="purpose-title" className={cn(h2Big, "mt-5")}>
              <Accent text={purpose.title} split={2} />
            </h2>
            <p className="mt-6 text-[19px] leading-[32px] text-body">{purpose.intro}</p>
          </div>

          <p className="mt-14 text-center text-[15px] font-semibold tracking-wide text-mauve">{purpose.listIntro}</p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {purpose.objectives.map((o, i) => (
              <li
                key={o}
                className="flex flex-col gap-5 rounded-[18px] bg-white p-7 shadow-[3px_13px_60px_-34px_#08132c73] ring-1 ring-ink/5"
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-royal text-gold">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {ICONS[i % ICONS.length]}
                  </svg>
                </span>
                <p className="text-[18px] leading-[28px] text-ink">{o}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing commitment and the next step. */}
      <section aria-label="Our commitment" className="bg-ivory px-2 pb-20 sm:px-4 sm:pb-[100px]">
        <div className="relative mx-auto max-w-figma overflow-hidden rounded-[2rem] bg-glow rays px-6 py-16 text-center text-cream sm:py-20">
          <div className="relative mx-auto max-w-3xl space-y-4 text-[19px] leading-[30px] text-mist">
            {purpose.closing.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="relative mt-10 flex flex-wrap justify-center gap-4">
            <ButtonLink href={site.primaryCta.href} arrow>
              {site.primaryCta.label}
            </ButtonLink>
            <ButtonLink href="/contribution-policy" variant="outline-light">
              Contribution Policy
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
