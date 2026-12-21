import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeHonorPicker } from "@/components/honor/HomeHonorPicker";
import { splitTitle } from "@/components/ui/AccentTitle";
import { ButtonLink } from "@/components/ui/Button";
import type { GalleryPhoto } from "@/content/gallery";
import { portrait, site } from "@/content/site";
import type { AmountLimits } from "@/lib/honor";
import { cn } from "@/lib/cn";
import type { HomeCopy, PublicMemory } from "@/lib/cms";
import type { Currency } from "@/lib/money";
import { HomeMemoryStarter } from "./HomeMemoryStarter";

/** Figma frame container: 1400px wide with 40px side padding. */
const container = "relative mx-auto max-w-figma px-4 sm:px-6 lg:px-10";

/** Figma section heading: Instrument Serif 76/76. */
const h2Class = "font-display text-[clamp(3rem,5.28vw,4.75rem)] leading-none text-ink";

type Photo = Pick<GalleryPhoto, "src" | "width" | "height" | "alt">;

function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow-figma text-label", className)}>{children}</p>;
}

/** Headline whose last part is the italic accent, split as the design does. */
function Accent({ text, split, className = "text-violet" }: { text: string; split: number; className?: string }) {
  const [lead, accent] = splitTitle(text, split);
  if (!accent) return <>{lead}</>;
  return (
    <>
      {lead} <em className={cn("italic", className)}>{accent}</em>
    </>
  );
}

/** The Figma white dove PNG, cropped the way every layer in the file crops it. */
function DoveImage({ sizes }: { sizes: string }) {
  return (
    <Image
      src="/images/figma/white-dove.png"
      alt=""
      width={1402}
      height={1122}
      sizes={sizes}
      className="absolute top-[-7.9%] left-[-22.62%] h-[115.08%] w-[144.83%] max-w-none"
    />
  );
}

/** Delicate lilac sprig PNG, 153 × 179 at 40% opacity. */
function Sprig({ className }: { className: string }) {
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

/** Section 2: Remembering Comfort (PRD §7.2), Figma node 18:239. */
export function RememberingSection({ c, photo }: { c: HomeCopy["remembering"]; photo: Photo }) {
  const [lead, accent] = splitTitle(c.title, "sentence");
  return (
    <section aria-labelledby="remembering-title" className="relative overflow-hidden bg-white py-[100px]">
      {/* Faint dove, mirrored, 404 × 407 at 12% opacity. */}
      <div
        aria-hidden="true"
        className="absolute top-[5.73px] left-[calc(50%+46px)] hidden h-[406.921px] w-[404px] -translate-x-1/2 -scale-x-100 overflow-hidden opacity-12 lg:block"
      >
        <DoveImage sizes="585px" />
      </div>
      <Sprig className="top-[616.73px] left-[-17px] hidden sm:block" />

      <div className={cn(container, "flex flex-col items-center gap-14 lg:flex-row lg:gap-[88px]")}>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-7">
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h2 id="remembering-title" className={h2Class}>
            {lead}
            {accent && (
              <>
                {" "}
                <br />
                <em className="text-violet italic">{accent}</em>
              </>
            )}
          </h2>
          <p className="max-w-[560px] text-[19px] leading-[32.3px] text-body">{c.body}</p>
          <ButtonLink href={c.cta.href} variant="outline-dark" arrow>
            {c.cta.label}
          </ButtonLink>
        </div>

        <figure className="relative w-full max-w-[533px] shrink-0">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1024px) 533px, 92vw"
            className="aspect-[533/579] w-full rounded-[14px] bg-white object-cover"
          />
          <figcaption
            aria-hidden="true"
            className="absolute top-[73.39%] left-[-16px] rounded-[10px] bg-violet px-6 py-3.5 font-display text-[28px] leading-[1.3] whitespace-nowrap text-[#e8cf8f] italic sm:left-[-65px] sm:text-[32px]"
          >
            Forever loved
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** Section 3: Her Eternal Legacy (PRD §7.3), Figma node 18:257. */
export function LegacySection({ c }: { c: HomeCopy["legacy"] }) {
  const [titleLead, titleRest] = splitTitle(c.title, 3);
  return (
    <section
      aria-labelledby="legacy-title"
      className="relative overflow-hidden bg-glow rays py-[100px] text-cream [--glow-h:828.53px] [--rays-pos:71.6%_0] [--rays-size:112.92%_111.38%]"
    >
      <div
        aria-hidden="true"
        className="absolute right-[-12.43px] bottom-[-14.73px] flex h-[145.388px] w-[120.868px] items-center justify-center"
      >
        <Image
          src="/images/figma/star-lily-legacy.svg"
          alt=""
          width={96}
          height={128}
          unoptimized
          className="max-w-none flex-none rotate-[-12.19deg]"
        />
      </div>

      <div className={container}>
        <figure className="flex flex-col items-center">
          <figcaption className="eyebrow-figma text-gold-gradient text-center">{c.eyebrow}</figcaption>
          <blockquote className="max-w-[1100px] pt-12 text-center font-display text-[clamp(3rem,6.4vw,5.76rem)] leading-[1.04] text-cream italic">
            <p>
              Forever Comfort. <span className="text-white">Forever loved.</span>{" "}
              <span className="text-gold-deep-gradient pr-[0.05em]">Forever remembered.</span>
            </p>
          </blockquote>
        </figure>

        <div className="pt-[88px]">
          <div className="h-px bg-cream/18" />
        </div>

        <div className="grid gap-8 pt-16 lg:grid-cols-2 lg:gap-16">
          <h2 id="legacy-title" className="font-display text-[clamp(2.75rem,4.17vw,3.75rem)] leading-[1.05] text-cream">
            {titleLead}
            {titleRest && (
              <>
                <br className="hidden sm:block" /> {titleRest}
              </>
            )}
          </h2>
          <div className="flex flex-col items-start gap-7">
            <p className="text-[19px] leading-[32.3px] text-mist">{c.body}</p>
            <ButtonLink href={c.cta.href} variant="outline-gold" arrow>
              {c.cta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Section 4: The Purpose Behind Her Legacy (PRD §7.4), Figma node 18:286.
 * Hidden until the wording is approved by family, counsel and the payment processor.
 */
export function PurposeSection({ c, approved }: { c: HomeCopy["purpose"]; approved: boolean }) {
  if (!approved) return null;
  const [lead, rest] = splitTitle(c.body, "sentence");
  return (
    <section aria-labelledby="purpose-title" className="bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 py-[100px] sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-[60px]">
        <div className="flex flex-col items-start gap-9 lg:w-[567.27px] lg:shrink-0">
          <Eyebrow className="flex min-h-[29px] items-center">{c.eyebrow}</Eyebrow>
          <h2 id="purpose-title" className="font-display text-[clamp(3.5rem,7vw,6.3rem)] leading-[0.95] text-ink">
            <Accent text={c.title} split={2} />
          </h2>
        </div>
        <div className="flex flex-col items-start gap-6 lg:w-[624px] lg:shrink-0">
          {rest ? (
            <>
              <p className="font-display text-[32px] leading-[41.6px] text-navy italic xl:w-[680.73px]">{lead}</p>
              <p className="text-[19px] leading-[32.3px] text-body">{rest}</p>
            </>
          ) : (
            <p className="text-[19px] leading-[32.3px] text-body">{c.body}</p>
          )}
          <ButtonLink href={c.cta.href} arrow>
            {c.cta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Section 5: Honor Her Memory (PRD §7.5), Figma node 18:298. Pathway only, no card fields. */
export function HonorSection({
  c,
  currencies,
  limits,
  paymentsEnabled,
  padTop = false,
}: {
  c: HomeCopy["honor"];
  currencies: readonly Currency[];
  limits: AmountLimits;
  paymentsEnabled: boolean;
  /** In the design the purpose section's 100px padding sits above the card; keep it when that section is hidden. */
  padTop?: boolean;
}) {
  return (
    <section aria-labelledby="honor-title" className={cn("bg-white pb-32", padTop && "pt-[100px]")}>
      <div className={container}>
        <div className="grid overflow-hidden rounded-[20px] bg-white shadow-[3px_13px_80px_-30px_#08132c73] lg:grid-cols-[599fr_719fr]">
          <div className="flex flex-col bg-[#24082c] bg-[radial-gradient(451.04px_451.04px_at_50%_50%,#5e1f72_0%,#441553_50%,#2a0b34_100%)]">
            <Image
              src={portrait.src}
              alt=""
              width={portrait.width}
              height={portrait.height}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[599.09/449.31] w-full object-cover"
            />
            <div className="flex flex-1 flex-col gap-[18px] bg-[radial-gradient(276.48px_310.69px_at_50%_0%,#6567ff_0%,#4547d6_50%,#2527ac_100%)] px-6 pt-11 pb-[52px] sm:px-12 lg:min-h-[307px]">
              <p className="eyebrow-figma text-label-honor">Honor Comfort</p>
              <h2 id="honor-title" className="font-display text-[clamp(2.75rem,3.89vw,3.5rem)] leading-none text-cream">
                <Accent text={c.title} split={1} className="text-label-honor" />
              </h2>
              <p className="max-w-[503px] text-[18px] leading-[29.7px] text-mist">{c.body}</p>
            </div>
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
            <HomeHonorPicker
              currencies={currencies}
              ctaLabel={c.cta}
              limits={limits}
              note={
                paymentsEnabled
                  ? "You’ll complete your gift on a secure checkout page."
                  : "You’ll review your gift on the next page."
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Section 6: Memories & Messages (PRD §7.6), Figma node 18:351. Approved messages only. */
export function MemoriesSection({ c, memories }: { c: HomeCopy["memories"]; memories: PublicMemory[] }) {
  return (
    <section aria-labelledby="memories-title" className="relative overflow-hidden bg-ivory py-[100px]">
      <div className={cn(container, "grid gap-12 lg:grid-cols-2 lg:gap-20")}>
        <div className="flex flex-col items-start gap-[26px]">
          <Eyebrow>Tributes &amp; Memories</Eyebrow>
          <h2 id="memories-title" className={h2Class}>
            <Accent text={c.title} split={2} />
          </h2>
          <p className="max-w-[520px] text-[19px] leading-[32.3px] text-body">{c.body}</p>

          <div className="w-full pt-3">
            {memories.length === 0 ? (
              <div className="flex items-center gap-1.5 rounded-[16px] border-[1.5px] border-dashed border-[#c7b2cf] px-6 py-9 sm:px-8">
                <span
                  aria-hidden="true"
                  className="flex h-[19px] items-center font-display text-[64px] leading-[38.4px] text-[#c9a24a]"
                >
                  “
                </span>
                <p className="font-display text-[24px] leading-[32.4px] text-mauve italic sm:text-[28px]">{c.empty}</p>
              </div>
            ) : (
              <>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {memories.slice(0, 4).map((m) => (
                    <li key={m.id}>
                      <MemoryCard memory={m} />
                    </li>
                  ))}
                </ul>
                <Link
                  href="/tributes"
                  className="mt-6 inline-flex min-h-11 items-center font-semibold text-violet underline-offset-4 hover:underline"
                >
                  Read all memories
                </Link>
              </>
            )}
          </div>
        </div>

        <HomeMemoryStarter ctaLabel={c.cta.label} action={c.cta.href} />
      </div>

      {/* Purple blossom arrangement, 335 × 267, overlapping the bottom edge. */}
      <div
        aria-hidden="true"
        className="absolute bottom-[-20.71px] left-[calc(50%-263px)] hidden h-[267.239px] w-[335.07px] overflow-hidden lg:block"
      >
        <Image
          src="/images/figma/purple-blossom.png"
          alt=""
          width={1536}
          height={1024}
          sizes="419px"
          className="absolute top-[-1.43%] left-[-11.3%] h-[104.38%] w-[124.88%] max-w-none"
        />
      </div>
      <Sprig className="top-[607.64px] left-[-32px] hidden sm:block" />
    </section>
  );
}

/** One approved message. Name and connection only if the visitor opted in. */
export function MemoryCard({ memory }: { memory: PublicMemory }) {
  return (
    <figure className="h-full rounded-2xl bg-white p-6 shadow-sm ring-1 ring-ink/5">
      {memory.photo && (
        <Image
          src={memory.photo.src}
          alt={memory.photo.alt}
          width={memory.photo.width}
          height={memory.photo.height}
          sizes="(min-width: 1024px) 24rem, 90vw"
          className="mb-4 aspect-[4/3] w-full rounded-xl object-cover"
        />
      )}
      <span aria-hidden="true" className="font-display text-4xl leading-none text-gold">
        “
      </span>
      <blockquote className="-mt-2 whitespace-pre-line text-ink/85">{memory.message}</blockquote>
      {memory.name && (
        <figcaption className="mt-4 text-sm font-semibold text-violet">
          — {memory.name}
          {memory.relationship && <span className="font-normal text-ink/70">, {memory.relationship}</span>}
          {memory.country && <span className="font-normal text-ink/70">, {memory.country}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Figma photo mosaic (node 18:395): a tall photo, a wide photo over two
 * small ones, and a tall photo on the right, in a 4 × 2 grid of 280px rows.
 */
const MOSAIC = [
  "col-span-2 aspect-[318/576] sm:col-span-1 lg:row-span-2 lg:aspect-auto",
  "col-span-2 aspect-[652/280] lg:aspect-auto",
  "col-span-2 aspect-[318/576] sm:col-span-1 lg:col-start-4 lg:row-span-2 lg:row-start-1 lg:aspect-auto",
  "aspect-[318/280] lg:col-start-2 lg:row-start-2 lg:aspect-auto",
  "aspect-[318/280] lg:col-start-3 lg:row-start-2 lg:aspect-auto",
];

/**
 * With three photographs the design repeats the wide one and a close crop of
 * the tall right one in the two small slots; with five or more each slot gets its own.
 */
function mosaicOrder(count: number): number[] {
  if (count >= 5) return [0, 1, 2, 3, 4];
  return [0, 1, 2, 1, 2].map((i, slot) => (slot < count ? slot : i));
}

/** Section 7: Photo Gallery (PRD §7.7), Figma node 18:384. Family-approved photographs only. */
export function GallerySection({ c, photos }: { c: HomeCopy["gallery"]; photos: GalleryPhoto[] }) {
  const mosaic = photos.length >= 3;
  const order = mosaic ? mosaicOrder(photos.length) : [];
  return (
    <section aria-labelledby="gallery-title" className="bg-white py-[100px]">
      <div className={container}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[620px] flex-col gap-[22px]">
            <h2 id="gallery-title" className={h2Class}>
              <Accent text={c.title} split={2} />
            </h2>
            <p className="text-[19px] leading-[32.3px] text-body xl:w-[686px]">{c.body}</p>
          </div>
          <ButtonLink href={c.cta.href} variant="outline-dark" arrow className="shrink-0 self-start lg:self-end">
            {c.cta.label}
          </ButtonLink>
        </div>

        {photos.length === 0 ? (
          <p className="mt-14 rounded-2xl border border-dashed border-ink/20 px-6 py-10 text-center font-display text-2xl text-ink/80 italic">
            {c.empty}
          </p>
        ) : mosaic ? (
          <ul className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:grid-rows-[280px_280px]">
            {order.map((photoIndex, slot) => {
              const p = photos[photoIndex];
              const repeat = photoIndex !== slot;
              return (
                <li key={slot} className={cn("relative overflow-hidden rounded-[8px] bg-white", MOSAIC[slot])}>
                  <Link
                    href="/gallery"
                    className="group block size-full"
                    // A repeated photograph is decoration; its first appearance carries the link and alt text.
                    {...(repeat ? { tabIndex: -1, "aria-hidden": true } : {})}
                  >
                    {repeat && slot === 4 ? (
                      // Figma's close crop of the tall photograph for the last small slot.
                      <span className="absolute inset-0 overflow-hidden bg-[#eadcef]">
                        <span className="absolute top-[-53.35%] left-[-56.67%] h-[314.81%] w-[207.89%]">
                          <Image
                            src={p.src}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 661px, 90vw"
                            className="object-cover"
                          />
                        </span>
                      </span>
                    ) : (
                      <Image
                        src={p.src}
                        alt={repeat ? "" : p.alt}
                        fill
                        sizes={slot === 1 ? "(min-width: 1024px) 652px, 92vw" : "(min-width: 1024px) 318px, 46vw"}
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="mt-14 grid grid-cols-2 gap-4">
            {photos.map((p) => (
              <li key={p.id} className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-[8px] sm:col-span-1">
                <Link href="/gallery" className="group block size-full">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 640px) 50vw, 92vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/**
 * Section 8: Final CTA (PRD §7.8), the top of Figma's footer frame (node 18:403).
 * The footer below continues the same glow and light rays.
 */
export function FinalCtaSection({ c }: { c: HomeCopy["finalCta"] }) {
  const [lead, accent] = splitTitle(c.title, "sentence");
  return (
    <section
      aria-labelledby="final-title"
      className="relative overflow-hidden bg-glow-footer rays text-cream [--rays-pos:71.6%_0] [--rays-size:112.92%_1018px]"
    >
      <div className="relative mx-auto flex max-w-figma flex-col items-center gap-[26px] px-4 py-[100px] text-center sm:px-6 lg:px-10">
        <div aria-hidden="true" className="relative h-[74px] w-[73px] overflow-hidden opacity-80">
          <DoveImage sizes="106px" />
        </div>
        <h2 id="final-title" className="font-display text-[clamp(3rem,7vw,6.3rem)] leading-none text-cream italic">
          {lead} {accent && <span className="text-gold-deep-gradient pr-[0.05em]">{accent}</span>}
        </h2>
        <p className="max-w-[834px] text-[21px] leading-[30.4px] text-mist">{c.body}</p>
        <div className="pt-2">
          <ButtonLink href={site.primaryCta.href} arrow size="lg">
            {site.primaryCta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
