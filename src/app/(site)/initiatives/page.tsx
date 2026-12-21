import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InitiativeCard } from "@/components/home/Impact";
import { LegacyContinues, PreviewNotice, impactContainer } from "@/components/initiatives/parts";
import { PageHero } from "@/components/ui/PageHero";
import { initiativesPage } from "@/content/copy";
import { getHomeCopy, getImpactView } from "@/lib/cms";

export const metadata: Metadata = {
  title: initiativesPage.title,
  description: "The charitable initiatives of the Comfort Kwaw Memorial Fund, with their projects and impact reports.",
};

/**
 * Every published initiative ("View All Activities"). Exists only once the
 * impact section is approved (or in an editor's preview).
 */
export default async function InitiativesPage() {
  const [impact, home] = await Promise.all([getImpactView(), getHomeCopy()]);
  if (!impact.visible) notFound();
  return (
    <>
      <PageHero eyebrow={home.impact.eyebrow} title={initiativesPage.title}>
        <p>{initiativesPage.intro}</p>
      </PageHero>
      <div className={`${impactContainer} py-14 sm:py-20`}>
        {impact.previewOnly && (
          <PreviewNotice>
            Preview only: visitors can’t open this page until “Impact section approved” is switched on in Site settings.
          </PreviewNotice>
        )}
        {impact.initiatives.length === 0 ? (
          <p className="mx-auto max-w-2xl rounded-2xl border border-dashed border-violet/30 px-6 py-12 text-center font-display text-2xl text-ink/80 italic">
            {initiativesPage.empty}
          </p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {impact.initiatives.map((i) => (
              <li key={i.id} className="flex">
                <InitiativeCard initiative={i} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </div>
      <LegacyContinues />
    </>
  );
}
