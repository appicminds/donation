import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { initiativesPage } from "@/content/copy";
import { cn } from "@/lib/cn";
import type { PublicReport, PublicUpdate } from "@/lib/cms";
import { STAGE_LABELS, type Stage } from "@/lib/initiatives";

/** Layout of the Figma frame: 1400px wide with 40px side padding (1320px of content). */
export const impactContainer = "mx-auto w-full max-w-[1400px] px-5 sm:px-10";

export const pill =
  "inline-flex min-h-11 items-center gap-2 rounded-full font-ui text-base transition-colors duration-200 focus-visible:outline-offset-4";

export function Arrow() {
  return <span aria-hidden="true">→</span>;
}

type Photo = { src: string; width: number; height: number; alt: string };

const BADGE: Record<Stage, string> = {
  ongoing: "bg-[#f3eff8] text-legacy",
  completed: "bg-[#dfffdb] text-[#328e27]",
  upcoming: "bg-[#faf6ef] text-[#7a5a1e]",
};

/** Upcoming, Ongoing or Completed. */
export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-ui text-[13px] font-bold tracking-[0.06em] uppercase",
        BADGE[stage],
      )}
    >
      {stage === "completed" ? (
        <Image src="/images/icons/check-completed.svg" alt="" width={12} height={12} />
      ) : (
        <span
          aria-hidden="true"
          className={cn("size-2 rounded-full", stage === "ongoing" ? "bg-legacy" : "border-[1.5px] border-[#7a5a1e]")}
        />
      )}
      {STAGE_LABELS[stage]}
    </span>
  );
}

/** Stand-in illustrations for cards without a photograph, matched to what the card is about. */
const CARD_ART: [RegExp, string][] = [
  [/border|abroad|overseas|travel|international/i, "borders"],
  [/heal|medic|surg|hospital|clinic|treatment|health/i, "healing"],
  [/care|support|assist|hardship|help/i, "care"],
];

/** The title decides first; the summary only when the title says nothing. */
function cardArt(title: string, summary: string): string {
  const name = [title, summary].flatMap((t) => CARD_ART.find(([re]) => re.test(t))?.[1] ?? [])[0] ?? "community";
  return `/images/cards/${name}.svg`;
}

/** A photograph, or the plain lilac placeholder until an approved one is uploaded. */
export function PhotoArea({ photo, sizes, className }: { photo: Photo | null; sizes: string; className?: string }) {
  return (
    <div className={cn("relative bg-[#e5daf3]", className)}>
      {photo && <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" />}
    </div>
  );
}

/**
 * A card for an initiative or a project. The whole card opens its page; the
 * link sits on the "Learn more" text so screen readers hear one clear link.
 */
export function WorkCard({
  href,
  title,
  subtitle,
  stage,
  place,
  summary,
  photo,
  headingLevel = "h3",
}: {
  href: string;
  title: string;
  subtitle?: string | null;
  stage: Stage;
  place?: string | null;
  summary: string;
  photo: Photo | null;
  headingLevel?: "h2" | "h3" | "h4";
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-[#e6e6e6] bg-white font-ui transition-shadow duration-200 focus-within:shadow-lg hover:shadow-lg">
      {photo ? (
        <PhotoArea
          photo={photo}
          sizes="(min-width: 1024px) 422px, (min-width: 768px) 50vw, 100vw"
          className="aspect-[422/264]"
        />
      ) : (
        <Image
          src={cardArt(title, summary)}
          alt=""
          width={844}
          height={528}
          unoptimized
          className="aspect-[422/264] w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col items-start gap-3.5 p-7">
        <div className="flex flex-wrap items-center gap-2.5">
          <StageBadge stage={stage} />
          {place && <span className="text-sm font-medium text-[#5e4e63]">{place}</span>}
        </div>
        <div>
          <Heading className="font-editorial text-[30px] leading-[1.1] font-normal text-ink-deep">{title}</Heading>
          {subtitle && <p className="mt-1 font-editorial text-xl text-legacy italic">{subtitle}</p>}
        </div>
        <p className="leading-[1.6] text-[#4e3e55]">{summary}</p>
        <Link
          href={href}
          className="mt-auto border-b-[1.5px] border-[#c9a24a] pt-2 pb-1 text-[15px] font-semibold text-[#3b0f48] group-hover:text-legacy after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4"
        >
          {stage === "completed" ? "Read the story" : "Learn more"} <Arrow />
          <span className="sr-only">: {title}</span>
        </Link>
      </div>
    </article>
  );
}

export function PreviewNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mb-8 rounded-lg bg-[#f3eff8] px-4 py-3 font-ui text-sm text-legacy">
      {children}
    </p>
  );
}

export function Paragraphs({ items, className }: { items: string[]; className?: string }) {
  return (
    <div className={cn("space-y-5", className)}>
      {items.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="font-editorial text-4xl leading-[1.05] font-normal text-ink-deep sm:text-[44px]">
      {children}
    </h2>
  );
}

export function Gallery({ photos, label }: { photos: Photo[]; label: string }) {
  if (photos.length === 0) return null;
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {photos.map((p, i) => (
        <li key={`${p.src}-${i}`}>
          <PhotoArea
            photo={p}
            sizes="(min-width: 640px) 33vw, 50vw"
            className="aspect-[4/3] overflow-hidden rounded-xl"
          />
        </li>
      ))}
    </ul>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const formatDate = (iso: string) => dateFormat.format(new Date(iso));

/** Progress updates, newest first. */
export function UpdatesList({
  updates,
  projectHref,
}: {
  updates: PublicUpdate[];
  projectHref?: (slug: string) => string;
}) {
  return (
    <ol className="space-y-6">
      {updates.map((u) => (
        <li key={u.id}>
          <article className="grid gap-6 rounded-2xl border border-[#e6e6e6] bg-white p-6 sm:p-8 md:grid-cols-[1fr_240px]">
            <div className="font-ui">
              <p className="text-sm font-medium text-[#5e4e63]">
                <time dateTime={u.date}>{formatDate(u.date)}</time>
                {u.project && projectHref && (
                  <>
                    {" · "}
                    <Link className="underline underline-offset-4 hover:text-legacy" href={projectHref(u.project.slug)}>
                      {u.project.title}
                    </Link>
                  </>
                )}
              </p>
              <h3 className="mt-2 font-editorial text-[28px] leading-[1.15] font-normal text-ink-deep">{u.title}</h3>
              <Paragraphs items={u.body} className="mt-3 leading-[1.7] text-[#4e3e55]" />
            </div>
            {u.photo && (
              <PhotoArea
                photo={u.photo}
                sizes="240px"
                className="aspect-[4/3] overflow-hidden rounded-xl md:self-start"
              />
            )}
          </article>
        </li>
      ))}
    </ol>
  );
}

const fileSize = (bytes: number | null) =>
  bytes ? (bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.ceil(bytes / 1000)} KB`) : null;

/** Impact reports with their key figures and an optional PDF. */
export function ReportsList({ reports }: { reports: PublicReport[] }) {
  return (
    <ul className="grid gap-6 lg:grid-cols-2">
      {reports.map((r) => (
        <li key={r.id} className="flex">
          <article className="flex w-full flex-col gap-4 rounded-2xl border border-[#e6e6e6] bg-white p-6 font-ui sm:p-8">
            <p className="text-sm font-medium text-[#5e4e63]">
              <time dateTime={r.date}>{formatDate(r.date)}</time>
              {r.project && ` · ${r.project.title}`}
            </p>
            <h3 className="font-editorial text-[28px] leading-[1.15] font-normal text-ink-deep">{r.title}</h3>
            {r.highlights.length > 0 && (
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {r.highlights.map((h, i) => (
                  <div key={i} className="flex flex-col rounded-xl bg-legacy p-4">
                    <dt className="text-sm text-[#faf6ef]">{h.label}</dt>
                    <dd className="order-first font-editorial text-4xl text-sand">{h.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Paragraphs items={r.summary} className="leading-[1.7] text-[#4e3e55]" />
            {r.document && (
              <a
                href={r.document.url}
                className="mt-auto self-start border-b-[1.5px] border-[#c9a24a] pt-2 pb-1 text-[15px] font-semibold text-[#3b0f48] hover:text-legacy"
              >
                Download {r.document.title} (PDF
                {fileSize(r.document.filesize) ? `, ${fileSize(r.document.filesize)}` : ""})
              </a>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}

/** The client's closing message for the initiatives pages. */
export function LegacyContinues() {
  const c = initiativesPage.legacy;
  return (
    <section aria-labelledby="legacy-continues" className="bg-legacy py-16 font-ui text-white sm:py-24">
      <div className={cn(impactContainer, "mx-auto max-w-[1000px] text-center")}>
        <h2 id="legacy-continues" className="font-ui text-[13px] font-semibold tracking-[0.24em] text-sand uppercase">
          {c.eyebrow}
        </h2>
        <p className="mx-auto mt-6 max-w-3xl text-lg leading-[1.7] text-white/85 sm:text-[19px]">{c.body}</p>
        <p className="mt-10 font-editorial text-4xl leading-[1.1] sm:text-5xl">{c.line1}</p>
        <p className="mt-4 font-editorial text-2xl text-sand italic sm:text-3xl">{c.line2}</p>
      </div>
    </section>
  );
}
