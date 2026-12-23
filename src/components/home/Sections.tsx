import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeHonorPicker } from "@/components/honor/HomeHonorPicker";
import { splitTitle } from "@/components/ui/AccentTitle";
import { ButtonLink } from "@/components/ui/Button";
import { galleryPage, herLifePage, honorPage, legacyValues, memorialFundPage, memoriesPage } from "@/content/copy";
import type { GalleryPhoto } from "@/content/gallery";
import { portrait, site } from "@/content/site";
import type { AmountLimits } from "@/lib/honor";
import { cn } from "@/lib/cn";
import { isSampleMemory } from "@/content/sampleMemories";
import type { HomeCopy, LegacyCopy, PublicMemory } from "@/lib/cms";
import type { Currency } from "@/lib/money";
import { HomeMemoryStarter } from "./HomeMemoryStarter";

/** Figma frame container: 1400px wide with 40px side padding. */
const container = "relative mx-auto max-w-figma px-4 sm:px-6 lg:px-10";

/** Figma section heading: Instrument Serif 76/76. */
const h2Class = "font-display text-[clamp(3rem,5.28vw,4.75rem)] leading-none text-heading";

/** Figma italic serif lead under a heading (26–30px, bronze on light bands). */
const leadClass = "font-display text-[clamp(1.5rem,2vw,1.75rem)] leading-[1.3] text-bronze italic";

type Photo = Pick<GalleryPhoto, "src" | "width" | "height" | "alt">;

/** Gold eyebrow; "bronze" where the band is too pale for the usual gold to pass 4.5:1. */
function Eyebrow({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "bronze" }) {
  return <p className={cn("eyebrow-figma", tone === "bronze" ? "text-bronze" : "text-label")}>{children}</p>;
}

/** Headline whose last part is the italic accent, split as the design does. */
function Accent({
  text,
  split,
  className = "text-accent",
  breakLine = false,
}: {
  text: string;
  split: Parameters<typeof splitTitle>[1];
  className?: string;
  /** Put the accent on its own line from the small breakpoint up. */
  breakLine?: boolean;
}) {
  const [lead, accent] = splitTitle(text, split);
  if (!accent) return <>{lead}</>;
  return (
    <>
      {lead} {breakLine && <br className="hidden sm:block" />}
      <em className={cn("italic", className)}>{accent}</em>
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

/** Figma "Her Life & Story" (node 18:239): story excerpt beside the garden photograph. */
export function HerLifeSection({ c, photo }: { c: HomeCopy["remembering"]; photo: Photo }) {
  const p = herLifePage;
  const excerpt = p.homeExcerpt;
  return (
    <section aria-labelledby="her-life-title" className="relative overflow-hidden bg-ivory py-[100px]">
      {/* Faint dove, mirrored, 404 × 407 at 12% opacity. */}
      <div
        aria-hidden="true"
        className="absolute top-[5.73px] left-[calc(50%+46px)] hidden h-[406.921px] w-[404px] -translate-x-1/2 -scale-x-100 overflow-hidden opacity-12 lg:block"
      >
        <DoveImage sizes="585px" />
      </div>
      <Sprig className="top-[653.73px] left-[-27px] hidden sm:block" />

      <div className={cn(container, "flex flex-col items-center gap-14 lg:flex-row lg:gap-[88px]")}>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-6">
          <Eyebrow>{p.eyebrow}</Eyebrow>
          <h2 id="her-life-title" className={h2Class}>
            <Accent text={p.title} split={2} breakLine />
          </h2>
          <p className="font-display text-[clamp(1.625rem,2.08vw,1.875rem)] leading-[1.17] tracking-[0.03em] text-soft italic">
            {p.subtitle}
          </p>
          {excerpt.map((text) => (
            <p key={text} className="max-w-[658px] text-[18px] leading-[26px] text-soft">
              {text}
            </p>
          ))}
          <ButtonLink href={c.cta.href} arrow>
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
            className="absolute top-[75.12%] left-[-16px] rounded-[10px] bg-royal px-6 py-3.5 font-display text-[28px] leading-[1.3] whitespace-nowrap text-gold italic sm:left-[-85px] sm:text-[32px]"
          >
            Forever loved
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** Vertical rule between value cells: fades in and out, as in the design. */
function ValueRule() {
  return (
    <span
      aria-hidden="true"
      className="hidden w-px self-stretch bg-gradient-to-b from-divider/0 via-divider via-48% to-divider/0 lg:block"
    />
  );
}

/** Figma "Her Values & Legacy" (node 89:2455): six values on indigo. */
export function LegacyValuesSection({ c }: { c: LegacyCopy }) {
  const rows = [legacyValues.slice(0, 3), legacyValues.slice(3)];
  return (
    <section
      aria-labelledby="legacy-values-title"
      className="relative overflow-hidden bg-glow py-[100px] text-cream before:opacity-[0.04] rays"
    >
      <div className={container}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:gap-[72px]">
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            <p className="eyebrow-figma text-gold-pale">Her Values &amp; Legacy</p>
            <h2
              id="legacy-values-title"
              className="font-display text-[clamp(3.25rem,5.8vw,5.22rem)] leading-none text-white"
            >
              <Accent text={c.title} split={2} className="text-gold-pale" breakLine />
            </h2>
          </div>
          <p className="text-[19px] leading-[32.3px] text-haze lg:w-[567.27px] lg:shrink-0">{c.opening}</p>
        </div>

        <div className="pt-14">
          {rows.map((row, r) => (
            <div key={r}>
              {r > 0 && (
                <div
                  aria-hidden="true"
                  className="hidden h-px bg-gradient-to-r from-divider/0 via-divider via-48% to-divider/0 opacity-70 lg:block"
                />
              )}
              <ol start={r * 3 + 1} className="flex flex-col lg:flex-row">
                {row.map((v, i) => (
                  <li key={v.name} className="contents">
                    {i > 0 && <ValueRule />}
                    <div className="flex flex-1 flex-col gap-3.5 border-t border-divider/40 px-0 py-8 sm:px-9 lg:min-h-[222.3px] lg:border-t-0 lg:py-10">
                      <span aria-hidden="true" className="font-display text-[20px] leading-[18px] text-gold-pale">
                        {String(r * 3 + i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-[38px] leading-none text-white">{v.name}</h3>
                      <p className="max-w-[366.66px] text-[16px] leading-[26.4px] text-periwinkle">{v.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <p className="mx-auto max-w-[900px] pt-12 text-center font-display text-[clamp(1.625rem,2.22vw,2rem)] leading-[1.3] text-gold italic">
          {c.closing}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="absolute right-[7.57px] bottom-[-19.62px] flex h-[145.388px] w-[120.868px] items-center justify-center"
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
    </section>
  );
}

/** Figma "About the Memorial Fund" (node 92:2667): introduction, then mission, vision and commitment. */
export function AboutFundSection() {
  const f = memorialFundPage;
  const cards = [
    { title: "Our Mission", text: f.mission },
    { title: "Our Vision", text: f.vision },
    { title: "Our Commitment", text: f.commitment },
  ];
  return (
    <section aria-labelledby="about-fund-title" className="bg-ivory py-[100px]">
      <div className={container}>
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-[22px]">
          <div className="flex min-w-0 flex-1 flex-col gap-[22px]">
            <Eyebrow>{f.eyebrow}</Eyebrow>
            <h2
              id="about-fund-title"
              className="max-w-[567.27px] font-display text-[clamp(3rem,4.72vw,4.25rem)] leading-none text-heading"
            >
              <Accent text={f.title} split={2} />
            </h2>
            <p className={leadClass}>{f.subtitle}</p>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[22px] text-[16px] leading-[24px] text-soft">
            {f.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        <ul className="grid gap-6 pt-14 md:grid-cols-3">
          {cards.map((card) => (
            <li key={card.title} className="flex flex-col gap-3.5 rounded-[16px] border-t-3 border-gold bg-white p-9">
              <h3 className="font-display text-[36px] leading-[1.3] text-heading">{card.title}</h3>
              <p className="text-[16px] leading-[27.2px] text-soft">{card.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Figma "Purpose of Contributions" (node 18:286).
 * Hidden until the wording is approved by family, counsel and the payment processor.
 */
export function PurposeSection({ c, approved }: { c: HomeCopy["purpose"]; approved: boolean }) {
  if (!approved) return null;
  const [lead, rest] = splitTitle(c.body, "sentence");
  return (
    <section aria-labelledby="purpose-title" className="bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 pt-[100px] pb-[72px] sm:px-6 lg:flex-row lg:gap-[22px] lg:px-[60px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[22px]">
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h2 id="purpose-title" className={cn(h2Class, "max-w-[567.27px]")}>
            <Accent text={c.title} split={3} />
          </h2>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[22px] leading-[26px]">
          <p className="text-[18px] text-soft">{lead}</p>
          {rest && <p className="text-[16px] text-soft-muted">{rest}</p>}
          <ButtonLink href={c.cta.href} variant="outline-dark" arrow>
            {c.cta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Figma "Honor Her Legacy" gift card (node 18:298). Pathway only, no card fields. */
export function HonorSection({
  c,
  currencies,
  limits,
  recurring,
  padTop = false,
}: {
  c: HomeCopy["honor"];
  currencies: readonly Currency[];
  limits: AmountLimits;
  /** Offers Monthly, Quarterly and Yearly as well as One time. */
  recurring: boolean;
  /** In the design the purpose section's 72px padding sits above the card; keep space when that section is hidden. */
  padTop?: boolean;
}) {
  // The design sets the body's first sentence as an italic serif line.
  const [lead, rest] = splitTitle(c.body, "sentence");
  const picker = { currencies, ctaLabel: c.cta, limits, note: honorPage.anonymous, recurring };
  return (
    <section aria-labelledby="honor-title" className={cn("bg-white pb-32", padTop && "pt-[100px]")}>
      <div className={container}>
        <div className="grid overflow-hidden rounded-[20px] bg-white shadow-[3px_13px_80px_-30px_#08132c73] lg:grid-cols-[599fr_719fr]">
          <div className="flex flex-col bg-royal">
            <Image
              src={portrait.src}
              alt=""
              width={portrait.width}
              height={portrait.height}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[599.09/449.31] w-full object-cover"
            />
            <div className="flex flex-1 flex-col gap-[18px] bg-royal px-6 pt-11 pb-[52px] sm:px-12 lg:min-h-[307px]">
              <p className="eyebrow-figma text-label-honor">Honor Comfort</p>
              <h2
                id="honor-title"
                className="font-display text-[clamp(2.75rem,3.61vw,3.25rem)] leading-none text-white"
              >
                <Accent text={c.title} split={1} className="text-gold-pale" />
              </h2>
              {rest ? (
                <>
                  <p className="font-display text-[24px] leading-[31.2px] text-periwinkle italic">{lead}</p>
                  <p className="max-w-[503px] text-[16px] leading-[26.4px] text-haze">{rest}</p>
                </>
              ) : (
                <p className="max-w-[503px] text-[16px] leading-[26.4px] text-haze">{c.body}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
            <HomeHonorPicker {...picker} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Figma "From Her Family" (node 92:2738): the son's letter beside the family's message. */
export function FamilySection() {
  const { son, family } = herLifePage;
  // The home page quotes the letter; the full text is on Her Life & Story.
  const [opening, , strength, teacher] = son.paragraphs;
  const hopes = son.paragraphs.slice(7, 10).join(" ");
  const closing = son.paragraphs[son.paragraphs.length - 1];
  const familyBody = family.paragraphs.slice(0, 4);
  const blessing = family.paragraphs[family.paragraphs.length - 1];
  return (
    <section aria-labelledby="family-eyebrow" className="bg-ivory py-[100px]">
      <div className={container}>
        <Eyebrow>
          <span id="family-eyebrow">From Her Family</span>
        </Eyebrow>
        <div className="flex flex-col gap-8 pt-9 lg:flex-row">
          <article
            aria-labelledby="son-letter-title"
            className="flex min-w-0 flex-1 flex-col gap-6 rounded-[20px] border border-card-line bg-white p-6 sm:p-12 lg:min-h-[758px] lg:justify-between lg:gap-0"
          >
            <div className="flex items-center gap-4">
              <Image
                src="/images/figma/son-letter-portrait.jpg"
                alt=""
                width={600}
                height={600}
                sizes="64px"
                className="size-16 shrink-0 rounded-full border-2 border-gold bg-white object-cover"
              />
              <p className="text-[13px] leading-[1.2] font-semibold tracking-[0.22em] text-bronze uppercase">
                {son.eyebrow}
              </p>
            </div>
            <h2
              id="son-letter-title"
              className="font-display text-[clamp(2.75rem,4.44vw,4rem)] leading-none text-heading"
            >
              <Accent text={son.title} split={2} />
            </h2>
            <p className="text-[18px] leading-[28px] text-soft">{opening}</p>
            <p className="text-[18px] leading-[28px] text-soft">{strength}</p>
            <blockquote className="my-2 border-l-2 border-gold pl-6 font-display text-[clamp(1.75rem,2.22vw,2rem)] leading-[1.25] text-royal italic">
              <p>{teacher}</p>
            </blockquote>
            <p className="text-[18px] leading-[26px] text-soft">{hopes}</p>
            <p className="font-display text-[32px] leading-[1.3] text-royal italic">{closing}</p>
            <p className="border-t border-[#e3e9f5] pt-[22px] text-[16px] leading-[1.2] text-soft">
              <strong className="font-bold text-heading">{son.signature}</strong> — {son.signatureNote}.
            </p>
          </article>

          <article
            aria-labelledby="family-message-title"
            className="flex flex-col gap-6 rounded-[20px] bg-royal p-6 sm:p-12 lg:w-[536px] lg:shrink-0 lg:justify-between lg:gap-0"
          >
            <h2
              id="family-message-title"
              className="font-display text-[clamp(2.5rem,3.19vw,2.875rem)] leading-[1.02] text-white"
            >
              {/* "A Message from the | Kwaw Family", as the design breaks it. */}
              <Accent text={family.title} split={2} className="text-gold-pale" breakLine />
            </h2>
            {familyBody.map((text) => (
              <p key={text} className="text-[17px] leading-[28px] text-haze">
                {text}
              </p>
            ))}
            <p className="pt-1 font-display text-[24px] leading-[31.2px] text-white italic">{blessing}</p>
            <p className="border-t border-ivory/18 pt-5 text-[16px] leading-[1.2] text-periwinkle">
              {family.signoff}
              <br />
              <span className="font-semibold text-white">{family.signature}</span>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

/** Figma "Tributes & Memories" (node 18:351). Approved messages only. */
export function MemoriesSection({ c, memories }: { c: HomeCopy["memories"]; memories: PublicMemory[] }) {
  const [lead, ...rest] = memoriesPage.intro;
  return (
    <section aria-labelledby="memories-title" className="relative overflow-hidden bg-frost py-[100px]">
      <div className={cn(container, "flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-[76px]")}>
        <div className="flex flex-col items-start gap-6 lg:w-[567.27px] lg:shrink-0">
          <Eyebrow tone="bronze">Tributes &amp; Memories</Eyebrow>
          <h2 id="memories-title" className={h2Class}>
            <Accent text={c.title} split={2} breakLine />
          </h2>
          <p className={leadClass}>{lead}</p>
          {rest.map((text) => (
            <p key={text} className="text-[18px] leading-[30.6px] text-soft">
              {text}
            </p>
          ))}

          {/* Three recent tributes, side by side in the space beside the form. */}
          {memories.length > 0 && (
            <div className="relative z-10 w-full pt-4">
              <ul className="grid gap-3 sm:grid-cols-3">
                {memories.slice(0, 3).map((m) => (
                  <li key={m.id} className="flex">
                    <MemoryCard memory={m} compact />
                  </li>
                ))}
              </ul>
              <Link
                href="/tributes"
                className="mt-4 inline-flex min-h-11 items-center font-semibold text-royal underline-offset-4 hover:underline"
              >
                Read all memories
              </Link>
            </div>
          )}
        </div>

        <HomeMemoryStarter ctaLabel={c.cta.label} action={c.cta.href} note={memoriesPage.review} />
      </div>

      <Sprig className="top-[827.64px] left-[-32px] hidden sm:block" />
    </section>
  );
}

/**
 * One approved message. Name and connection only if the visitor opted in.
 * `compact`: the small card beside the home page form (square photo, the first
 * lines of the message; the full text is on the Tributes page).
 */
export function MemoryCard({ memory, compact = false }: { memory: PublicMemory; compact?: boolean }) {
  return (
    <figure
      className={cn("rounded-2xl bg-white shadow-sm ring-1 ring-ink/5", compact ? "flex w-full flex-col p-3" : "p-6")}
    >
      {memory.photo && (
        <Image
          src={memory.photo.src}
          alt={memory.photo.alt}
          width={memory.photo.width}
          height={memory.photo.height}
          sizes={compact ? "(min-width: 640px) 12rem, 90vw" : "(min-width: 1024px) 24rem, 90vw"}
          // Built-in photos (the sample tributes) are already web-sized: serve them as they are,
          // so they never depend on the image optimiser. Uploaded photos are still optimised.
          unoptimized={memory.photo.src.startsWith("/images/")}
          className={cn(
            "w-full rounded-xl object-cover",
            compact ? "mb-3 aspect-square object-top" : "mb-4 aspect-[4/3]",
          )}
        />
      )}
      <div className="flex items-start justify-between gap-2">
        <span
          aria-hidden="true"
          className={cn("font-display leading-none text-gold", compact ? "text-3xl" : "text-4xl")}
        >
          “
        </span>
        {isSampleMemory(memory.id) && (
          <span className="mt-1 rounded-full bg-royal/[0.07] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-ink/70 uppercase">
            Sample
          </span>
        )}
      </div>
      <blockquote
        className={cn(
          "-mt-2 whitespace-pre-line text-ink/85",
          compact && "line-clamp-4 min-h-[5.8em] text-[14px] leading-[1.45]",
        )}
      >
        {memory.message}
      </blockquote>
      {memory.name && (
        <figcaption className={cn("font-semibold text-violet", compact ? "mt-auto pt-2 text-xs" : "mt-4 text-sm")}>
          — {memory.name}
          {compact ? (
            memory.relationship && <span className="block font-normal text-ink/70">{memory.relationship}</span>
          ) : (
            <>
              {memory.relationship && <span className="font-normal text-ink/70">, {memory.relationship}</span>}
              {memory.country && <span className="font-normal text-ink/70">, {memory.country}</span>}
            </>
          )}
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

/** Figma "Memorial Gallery" (node 18:384). Family-approved photographs only. */
export function GallerySection({ c, photos }: { c: HomeCopy["gallery"]; photos: GalleryPhoto[] }) {
  const mosaic = photos.length >= 3;
  const order = mosaic ? mosaicOrder(photos.length) : [];
  // CMS body is the italic lead; the design adds the gallery page's two introduction paragraphs.
  const paragraphs = galleryPage.intro.slice(1);
  return (
    <section aria-labelledby="gallery-title" className="bg-white py-[100px]">
      <div className={container}>
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-[72px]">
          <div className="flex min-w-0 flex-1 flex-col gap-[22px]">
            <Eyebrow>Memorial Gallery</Eyebrow>
            <h2 id="gallery-title" className={cn(h2Class, "max-w-[680.73px]")}>
              <Accent text={c.title} split={2} />
            </h2>
            <p className={leadClass}>{c.body}</p>
          </div>
          <div className="flex flex-col items-start justify-between gap-6 lg:w-[553px] lg:shrink-0">
            <div className="flex flex-col gap-4">
              {paragraphs.map((text) => (
                <p key={text} className="text-[18px] leading-[30.6px] text-soft">
                  {text}
                </p>
              ))}
            </div>
            <ButtonLink href={c.cta.href} arrow>
              {c.cta.label}
            </ButtonLink>
          </div>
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
 * Figma closing call to action, the top of the footer frame (node 18:403).
 * The footer below continues the same indigo and light rays.
 */
export function FinalCtaSection() {
  const [first, second, third] = site.motto;
  return (
    <section
      aria-labelledby="final-title"
      className="relative overflow-hidden bg-glow-footer rays text-cream [--rays-pos:71.6%_0] [--rays-size:112.92%_1018px]"
    >
      <div className="relative mx-auto flex max-w-figma flex-col items-center gap-[26px] px-4 py-[100px] text-center sm:px-6 lg:px-10">
        <div aria-hidden="true" className="relative h-[74px] w-[73px] overflow-hidden opacity-80">
          <DoveImage sizes="106px" />
        </div>
        <h2 id="final-title" className="font-display text-[clamp(3rem,6.4vw,5.76rem)] leading-[1.02] text-white">
          {first}. {second}. <br className="hidden sm:block" />
          <em className="text-gold-pale italic">{third}.</em>
        </h2>
        <p className="max-w-[834px] text-[21px] leading-[30.4px] text-mist">{herLifePage.family.paragraphs[4]}</p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <ButtonLink href={site.primaryCta.href} arrow size="lg">
            {site.primaryCta.label}
          </ButtonLink>
          <ButtonLink href="/tributes#share" variant="outline-light" size="lg" className="border-white text-white">
            Share a Memory
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
