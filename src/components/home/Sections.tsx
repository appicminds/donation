import Image from "next/image";
import Link from "next/link";
import { MemoryForm } from "@/components/forms/Forms";
import { HomeHonorPicker } from "@/components/honor/HomeHonorPicker";
import { AccentTitle, splitTitle } from "@/components/ui/AccentTitle";
import { ButtonLink } from "@/components/ui/Button";
import { Dove, StarLily } from "@/components/ui/Decor";
import { FloralAccent } from "@/components/ui/FloralAccent";
import { Notice } from "@/components/ui/Notice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { memoriesPage } from "@/content/copy";
import type { GalleryPhoto } from "@/content/gallery";
import { portrait, site } from "@/content/site";
import type { AmountLimits } from "@/lib/honor";
import { cn } from "@/lib/cn";
import type { HomeCopy, PublicMemory } from "@/lib/cms";
import type { Currency } from "@/lib/money";

const container = "mx-auto max-w-site px-4 sm:px-6 lg:px-8";

type Photo = Pick<GalleryPhoto, "src" | "width" | "height" | "alt">;

/** Section 2: Remembering Comfort (PRD §7.2). Text left, photograph right. */
export function RememberingSection({ c, photo }: { c: HomeCopy["remembering"]; photo: Photo }) {
  return (
    <section aria-labelledby="remembering-title" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <Dove className="absolute top-10 left-[38%] hidden w-80 opacity-[0.07] lg:block" />
      <FloralAccent className="absolute -bottom-6 -left-4 w-24 opacity-60 sm:w-32" />
      <div className={`${container} relative grid items-center gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-20`}>
        <div>
          <SectionHeading
            eyebrow={c.eyebrow}
            title={<AccentTitle text={c.title} split="comma" breakLine />}
            id="remembering-title"
          >
            <p className="max-w-xl">{c.body}</p>
          </SectionHeading>
          <ButtonLink href={c.cta.href} variant="outline-dark" arrow className="mt-9">
            {c.cta.label}
          </ButtonLink>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:mr-0">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1024px) 36rem, 92vw"
            className="aspect-[12/13] w-full rounded-3xl object-cover object-[50%_25%] shadow-xl"
          />
          <p
            aria-hidden="true"
            className="absolute bottom-[12%] -left-3 rounded-2xl bg-violet px-7 py-4 font-display text-3xl text-white italic shadow-lg sm:-left-10 sm:text-4xl"
          >
            Forever loved
          </p>
        </div>
      </div>
    </section>
  );
}

/** Section 3: Her Eternal Legacy (PRD §7.3). Full-width blue band. */
export function LegacySection({ c }: { c: HomeCopy["legacy"] }) {
  return (
    <section aria-labelledby="legacy-title" className="relative overflow-hidden bg-hero text-white">
      <StarLily className="absolute right-2 -bottom-4 w-14 opacity-80 sm:w-20" />
      <div className={`${container} py-20 sm:py-28`}>
        <figure className="text-center">
          <figcaption className="eyebrow text-gold-light">{c.eyebrow}</figcaption>
          <blockquote className="mx-auto mt-8 max-w-5xl font-display text-5xl leading-[1.05] italic sm:text-7xl lg:text-8xl">
            <p>
              Forever Comfort. Forever loved. <br className="hidden md:block" />
              <span className="text-gold-gradient pr-[0.05em]">Forever remembered.</span>
            </p>
          </blockquote>
        </figure>

        <div className="mt-16 grid gap-8 border-t border-white/15 pt-14 sm:mt-20 lg:grid-cols-2 lg:gap-16 lg:pt-20">
          <h2 id="legacy-title" className="max-w-xl text-5xl text-white sm:text-6xl">
            {c.title}
          </h2>
          <div>
            <p className="text-base text-white/90 sm:text-lg">{c.body}</p>
            <ButtonLink href={c.cta.href} variant="outline-gold" arrow className="mt-9">
              {c.cta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Section 4: The Purpose Behind Her Legacy (PRD §7.4). Hidden until the
 * wording is approved by family, counsel and the payment processor.
 */
export function PurposeSection({ c, approved }: { c: HomeCopy["purpose"]; approved: boolean }) {
  if (!approved) return null;
  const [lead, rest] = splitTitle(c.body, "sentence");
  return (
    <section aria-labelledby="purpose-title" className="bg-white pt-20 sm:pt-28">
      <div className={`${container} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
        <SectionHeading
          eyebrow={c.eyebrow}
          title={<AccentTitle text={c.title} split={2} breakLine />}
          id="purpose-title"
          className="[&_h2]:text-6xl sm:[&_h2]:text-7xl"
        />
        <div>
          {rest ? (
            <>
              <p className="font-display text-3xl leading-snug text-royal-deep italic sm:text-4xl">{lead}</p>
              <p className="mt-6 text-base text-ink/80 sm:text-lg">{rest}</p>
            </>
          ) : (
            <p className="text-base text-ink/80 sm:text-lg">{c.body}</p>
          )}
          <ButtonLink href={c.cta.href} arrow className="mt-8">
            {c.cta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Section 5: Honor Her Memory (PRD §7.5). Pathway only, no card fields. */
export function HonorSection({
  c,
  currencies,
  limits,
  paymentsEnabled,
}: {
  c: HomeCopy["honor"];
  currencies: readonly Currency[];
  limits: AmountLimits;
  paymentsEnabled: boolean;
}) {
  return (
    <section aria-labelledby="honor-title" className="bg-white py-20 sm:py-28">
      <div className={container}>
        <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-30px_rgb(36_9_47/0.28)] ring-1 ring-ink/5 lg:grid-cols-[0.82fr_1fr]">
          <div className="flex flex-col bg-hero text-white">
            <Image
              src={portrait.src}
              alt=""
              width={portrait.width}
              height={portrait.height}
              sizes="(min-width: 1024px) 34rem, 100vw"
              className="aspect-[4/3] w-full object-cover object-[50%_20%] lg:aspect-[1/0.75]"
            />
            <div className="flex-1 px-8 py-10 sm:px-12 sm:py-14">
              <p className="eyebrow text-gold-light">Honor Comfort</p>
              <h2 id="honor-title" className="mt-4 text-5xl sm:text-6xl">
                <AccentTitle text={c.title} split={1} accentClassName="text-gold-gradient pr-[0.05em]" />
              </h2>
              <p className="mt-5 max-w-md text-base text-white/90 sm:text-lg">{c.body}</p>
            </div>
          </div>
          <div className="px-6 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-20">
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

/** Section 6: Memories & Messages (PRD §7.6). Approved messages only. */
export function MemoriesSection({
  c,
  memories,
  submissionsOpen,
  photosEnabled,
}: {
  c: HomeCopy["memories"];
  memories: PublicMemory[];
  submissionsOpen: boolean;
  photosEnabled: boolean;
}) {
  return (
    <section aria-labelledby="memories-title" className="relative overflow-hidden bg-ivory py-20 sm:py-28">
      <FloralAccent className="absolute -bottom-6 -left-4 w-24 opacity-70 sm:w-32" />
      <div className={`${container} relative grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16`}>
        <div>
          <SectionHeading eyebrow="Guestbook" title={<AccentTitle text={c.title} split={1} />} id="memories-title">
            <p className="max-w-md">{c.body}</p>
          </SectionHeading>

          <div className="mt-10">
            {memories.length === 0 ? (
              <div className="flex gap-3 rounded-2xl border border-dashed border-ink/20 px-8 py-9">
                <span aria-hidden="true" className="font-display text-5xl leading-none text-gold">
                  “
                </span>
                <p className="font-display text-3xl text-ink/80 italic">{c.empty}</p>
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

        <div className="relative">
          <StarLily className="absolute -top-10 -right-2 hidden w-14 opacity-80 lg:block" />
          <div className="relative rounded-[1.75rem] bg-white p-7 shadow-[0_30px_60px_-30px_rgb(36_9_47/0.25)] ring-1 ring-ink/5 sm:p-12">
            <h3 id="home-share-title" className="text-4xl text-ink sm:text-5xl">
              Leave a message
            </h3>
            {submissionsOpen ? (
              <div className="mt-8">
                <MemoryForm photosEnabled={photosEnabled} labelledBy="home-share-title" />
              </div>
            ) : (
              <>
                <p className="mt-4 text-ink/80">{memoriesPage.moderation}</p>
                <Notice className="mt-6">{memoriesPage.notYetOpen}</Notice>
                <ButtonLink href={c.cta.href} arrow className="mt-8">
                  {c.cta.label}
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </div>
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
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Grid placement for the five-photo mosaic in the design: tall photo, a wide
 * photo over two small ones, and a tall photo on the right.
 */
const MOSAIC = [
  "col-span-2 aspect-[4/5] lg:col-span-1 lg:row-span-2 lg:aspect-auto",
  "col-span-2 aspect-[16/9] lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "col-span-2 aspect-[4/5] lg:col-span-1 lg:col-start-4 lg:row-span-2 lg:row-start-1 lg:aspect-auto",
];

/** Section 7: Photo Gallery (PRD §7.7). Family-approved photographs only. */
export function GallerySection({ c, photos: all }: { c: HomeCopy["gallery"]; photos: GalleryPhoto[] }) {
  const mosaic = all.length >= 5;
  const photos = all.slice(0, mosaic ? 5 : 3);
  return (
    <section aria-labelledby="gallery-title" className="bg-white py-20 sm:py-28">
      <div className={container}>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading title={<AccentTitle text={c.title} split={1} />} id="gallery-title">
            <p>{c.body}</p>
          </SectionHeading>
          <ButtonLink href={c.cta.href} variant="outline-dark" arrow className="shrink-0 self-start sm:self-end">
            {c.cta.label}
          </ButtonLink>
        </div>

        {photos.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-ink/20 px-6 py-10 text-center font-display text-2xl text-ink/80 italic">
            {c.empty}
          </p>
        ) : (
          <ul
            className={cn(
              "mt-12 grid gap-4 sm:gap-5",
              mosaic ? "grid-cols-2 lg:h-[50rem] lg:grid-cols-4 lg:grid-rows-2" : "grid-cols-2 lg:grid-cols-4",
            )}
          >
            {photos.map((p, i) => (
              <li
                key={p.id}
                className={cn(
                  "relative overflow-hidden rounded-2xl bg-ivory",
                  mosaic ? MOSAIC[i] : "col-span-2 aspect-[4/3] lg:col-span-2",
                )}
              >
                <Link href="/gallery" className="group block size-full">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 90vw"
                    className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              </li>
            ))}
            {/* Until the mosaic can be filled, an odd count ends with the "more to come" note. */}
            {!mosaic && photos.length % 2 === 1 && (
              <li className="col-span-2 flex items-center justify-center rounded-2xl border border-dashed border-ink/20 px-8 py-12 text-center">
                <p className="max-w-sm font-display text-3xl text-ink/80 italic">{c.empty}</p>
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Section 8: Final CTA (PRD §7.8). Blue closing band that flows into the footer. */
export function FinalCtaSection({ c }: { c: HomeCopy["finalCta"] }) {
  return (
    <section aria-labelledby="final-title" className="relative overflow-hidden bg-hero text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
        <Dove className="mx-auto w-20 sm:w-28" />
        <h2 id="final-title" className="mt-8 text-5xl leading-[1.05] italic sm:text-7xl lg:text-8xl">
          <AccentTitle text={c.title} split="sentence" accentClassName="text-gold-gradient pr-[0.05em]" />
        </h2>
        <p className="mx-auto mt-7 max-w-2xl text-lg text-white/90 sm:text-xl">{c.body}</p>
        <ButtonLink href={site.primaryCta.href} arrow className="mt-10 min-h-14 px-10 text-base">
          {site.primaryCta.label}
        </ButtonLink>
      </div>
    </section>
  );
}
