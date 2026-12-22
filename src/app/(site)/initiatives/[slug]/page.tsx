import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Arrow,
  Gallery,
  LegacyContinues,
  Paragraphs,
  PhotoArea,
  PreviewNotice,
  ReportsList,
  SectionTitle,
  StageBadge,
  UpdatesList,
  WorkCard,
  impactContainer,
  pill,
} from "@/components/initiatives/parts";
import { initiativesPage } from "@/content/copy";
import { cn } from "@/lib/cn";
import { getInitiativeView } from "@/lib/cms";
import { STAGE_GROUP_TITLES, groupByStage, projectPath } from "@/lib/initiatives";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const view = await getInitiativeView((await params).slug);
  if (!view.visible || !view.initiative) return { title: initiativesPage.title };
  return { title: view.initiative.name, description: view.initiative.summary };
}

/** One initiative: what it does, its projects by stage, progress updates and impact reports. */
export default function InitiativePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      <Initiative params={params} />
    </Suspense>
  );
}

async function Initiative({ params }: Props) {
  const { slug } = await params;
  const view = await getInitiativeView(slug);
  if (!view.visible || !view.initiative) notFound();
  const i = view.initiative;
  const groups = groupByStage(i.projects);

  return (
    <div className="font-ui">
      <section
        aria-labelledby="page-title"
        className="border-b border-[#e6dce6] bg-white pt-10 pb-16 sm:pt-14 sm:pb-24"
      >
        <div className={impactContainer}>
          {view.previewOnly && (
            <PreviewNotice>
              Preview only: visitors can’t open this page until “Impact section approved” is switched on in Site
              settings.
            </PreviewNotice>
          )}
          <nav aria-label="Breadcrumb" className="text-sm text-[#5e4e63]">
            <Link href="/initiatives" className="underline underline-offset-4 hover:text-legacy">
              {initiativesPage.title}
            </Link>
          </nav>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_minmax(0,560px)] lg:items-start lg:gap-16">
            <div className="flex flex-col items-start gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <StageBadge stage={i.stage} />
                {i.country && <span className="text-sm font-medium text-[#5e4e63]">{i.country}</span>}
              </div>
              <h1
                id="page-title"
                className="font-editorial text-5xl leading-[1] font-normal text-[#0c082c] sm:text-7xl lg:text-[84px]"
              >
                {i.name}
                {i.subtitle && <span className="mt-3 block text-[0.55em] text-legacy italic">{i.subtitle}</span>}
              </h1>
              <p className="text-lg leading-[1.7] text-[#4e3e55] sm:text-[19px]">{i.summary}</p>
              <Link
                href={{ pathname: "/honor", query: { initiative: i.slug } }}
                className={cn(pill, "bg-sand px-[26px] py-4 font-medium text-ink-deep hover:bg-[#e2c793]")}
              >
                {initiativesPage.support.button} <Arrow />
              </Link>
            </div>
            <PhotoArea
              photo={i.photo}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] overflow-hidden rounded-[20px]"
            />
          </div>
        </div>
      </section>

      {(i.description.length > 0 || i.gallery.length > 0) && (
        <section aria-labelledby="about" className="py-16 sm:py-20">
          <div className={cn(impactContainer, "grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16")}>
            <div>
              <SectionTitle id="about">About this initiative</SectionTitle>
              <Paragraphs items={i.description} className="mt-6 text-lg leading-[1.7] text-[#4e3e55]" />
            </div>
            <Gallery photos={i.gallery} label={`Photographs: ${i.name}`} />
          </div>
        </section>
      )}

      {groups.map((g) => (
        <section key={g.stage} aria-labelledby={`projects-${g.stage}`} className="py-12 sm:py-16">
          <div className={impactContainer}>
            <SectionTitle id={`projects-${g.stage}`}>{STAGE_GROUP_TITLES[g.stage]}</SectionTitle>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => (
                <li key={p.id} className="flex">
                  <WorkCard
                    href={projectPath(i.slug, p.slug)}
                    title={p.title}
                    stage={p.stage}
                    place={p.location}
                    summary={p.summary}
                    photo={p.photo}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {i.updates.length > 0 && (
        <section aria-labelledby="updates" className="bg-[#faf6ef] py-16 sm:py-20">
          <div className={impactContainer}>
            <SectionTitle id="updates">Project updates</SectionTitle>
            <div className="mt-10">
              <UpdatesList updates={i.updates} projectHref={(p) => projectPath(i.slug, p)} />
            </div>
          </div>
        </section>
      )}

      {i.reports.length > 0 && (
        <section aria-labelledby="reports" className="py-16 sm:py-20">
          <div className={impactContainer}>
            <SectionTitle id="reports">Impact reports</SectionTitle>
            <div className="mt-10">
              <ReportsList reports={i.reports} />
            </div>
          </div>
        </section>
      )}

      <LegacyContinues />
    </div>
  );
}
