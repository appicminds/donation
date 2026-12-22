import Link from "next/link";
import { Arrow, PreviewNotice, WorkCard, impactContainer, pill } from "@/components/initiatives/parts";
import type { HomeCopy, ImpactStat, PublicInitiative } from "@/lib/cms";
import { cn } from "@/lib/cn";
import { initiativePath } from "@/lib/initiatives";

/**
 * "Her Legacy in Action" (Figma: Charitable Impact), right under the hero.
 * The first three initiatives by order show as cards; each opens its own page.
 */
export function ImpactSection({
  c,
  stats,
  initiatives,
  previewOnly = false,
}: {
  c: HomeCopy["impact"];
  stats: ImpactStat[];
  initiatives: PublicInitiative[];
  /** Draft preview while the section is still switched off for visitors. */
  previewOnly?: boolean;
}) {
  const cards = initiatives.slice(0, 3);
  return (
    <section aria-labelledby="impact-title" className="border-t border-[#e6dce6] bg-white py-16 font-ui sm:py-[100px]">
      <div className={impactContainer}>
        {previewOnly && (
          <PreviewNotice>
            Preview only: visitors don’t see this section until “Impact section approved” is switched on in Site
            settings.
          </PreviewNotice>
        )}

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="flex flex-col gap-7 lg:w-[371px] lg:shrink-0">
            <p className="text-[13px] font-semibold tracking-[0.24em] text-sand uppercase">{c.eyebrow}</p>
            <h2
              id="impact-title"
              className="font-editorial text-6xl leading-[0.94] font-normal text-[#0c082c] sm:text-7xl lg:text-[100.8px] lg:leading-[95px]"
            >
              <span className="block">{c.titleLine1}</span>
              <span className="block text-legacy italic">{c.titleLine2}</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-8 lg:w-[567px]">
            <p className="text-lg leading-[1.7] text-[#4e3e55] sm:text-[19px]">{c.body}</p>
            {initiatives.length > 0 && (
              <Link
                href="/initiatives"
                className={cn(pill, "bg-sand px-[26px] py-4 font-medium text-ink-deep hover:bg-[#e2c793]")}
              >
                {c.ctaLabel} <Arrow />
              </Link>
            )}
          </div>
        </div>

        {stats.length > 0 && (
          <div className="mt-16 rounded-[20px] bg-legacy p-4">
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col gap-3 px-9 py-10">
                  <dt className="text-base font-semibold text-[#faf6ef]">{s.label}</dt>
                  {/* The number reads first on screen, after its label for screen readers. */}
                  <dd className="order-first font-editorial text-[72px] leading-[72px] text-sand">{s.value}</dd>
                  {s.note && <dd className="text-[15px] leading-[1.5] text-white/80">{s.note}</dd>}
                </div>
              ))}
            </dl>
          </div>
        )}

        {cards.length > 0 && (
          <>
            <div className="mt-16 flex flex-col gap-6 sm:mt-[88px] sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-2.5">
                <h3 className="font-editorial text-4xl leading-[1.05] font-normal text-ink-deep sm:text-[44px]">
                  {c.activitiesTitle}
                </h3>
                <p className="text-[17px] text-[#5e4e63]">{c.activitiesBody}</p>
              </div>
              <Link
                href="/initiatives"
                className={cn(
                  pill,
                  "self-start border-[1.5px] border-[#3b0f48] px-6 py-[15px] font-semibold text-[#3b0f48] hover:bg-[#3b0f48] hover:text-white sm:self-auto",
                )}
              >
                {c.activitiesCta} <Arrow />
              </Link>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {cards.map((i) => (
                <li key={i.id} className="flex">
                  <InitiativeCard initiative={i} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

/** One initiative's card, opening its own page. Shared by the homepage and /initiatives. */
export function InitiativeCard({
  initiative: i,
  headingLevel = "h4",
}: {
  initiative: PublicInitiative;
  headingLevel?: "h2" | "h3" | "h4";
}) {
  return (
    <WorkCard
      href={initiativePath(i.slug)}
      title={i.name}
      subtitle={i.subtitle}
      stage={i.stage}
      place={i.country}
      summary={i.summary}
      photo={i.photo}
      headingLevel={headingLevel}
    />
  );
}
