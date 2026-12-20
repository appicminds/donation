import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { CurvedDivider } from "@/components/ui/CurvedDivider";
import { FloralAccent } from "@/components/ui/FloralAccent";
import { GlowPortrait } from "@/components/ui/GlowPortrait";
import { legacyPage as legacyDefaults, legacyValues } from "@/content/copy";
import { getLegacyCopy } from "@/lib/cms";
import { portrait, site } from "@/content/site";

export const metadata: Metadata = { title: legacyDefaults.title, description: legacyDefaults.opening };

/**
 * Her Legacy (client notes §3): her values and the legacy she left behind.
 */
export default async function LegacyPage() {
  const legacyPage = await getLegacyCopy();
  return (
    <>
      <section aria-labelledby="page-title" className="relative overflow-hidden bg-hero text-white">
        <div className="mx-auto grid max-w-site items-center gap-8 px-4 pt-14 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="animate-fade-up pb-6 lg:pb-20">
            <p className="eyebrow text-gold">In Loving Memory of Comfort Kwaw</p>
            <h1 id="page-title" className="mt-4 text-5xl sm:text-7xl">
              {legacyPage.title}
            </h1>
            <p className="mt-6 max-w-md font-display text-2xl text-white/90 italic sm:text-3xl">{legacyPage.opening}</p>
          </div>
          <GlowPortrait
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            priority
          />
        </div>
        <CurvedDivider className="-mt-6 sm:-mt-10" />
      </section>

      <section aria-labelledby="values-title" className="mx-auto max-w-site px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="text-center">
          <p className="eyebrow text-violet">Her Values &amp; Legacy</p>
          <h2 id="values-title" className="mt-3 text-4xl text-ink sm:text-5xl">
            The Values She Lived By
          </h2>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {legacyValues.map((v) => (
            <li key={v.name} className="rounded-2xl border-t-4 border-gold bg-white p-6 shadow-sm">
              <h3 className="font-display text-3xl text-ink">{v.name}</h3>
              <p className="mt-3 text-ink/85">{v.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Closing words" className="px-2 pb-16 sm:px-4 sm:pb-24">
        <div className="relative mx-auto max-w-[88rem] overflow-hidden rounded-[2rem] bg-hero px-6 py-16 text-center text-white sm:py-20">
          <FloralAccent className="absolute -bottom-4 -left-3 w-24 opacity-80" />
          <p className="mx-auto max-w-2xl font-display text-3xl leading-snug italic sm:text-4xl">
            {legacyPage.closing}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <ButtonLink href={site.primaryCta.href} arrow>
              {site.primaryCta.label}
            </ButtonLink>
            <ButtonLink href="/tributes#share" variant="outline-light">
              Share a Memory
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
