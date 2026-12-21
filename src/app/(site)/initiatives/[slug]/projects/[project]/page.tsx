import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Arrow,
  Gallery,
  Paragraphs,
  PhotoArea,
  PreviewNotice,
  ReportsList,
  SectionTitle,
  StageBadge,
  UpdatesList,
  impactContainer,
  pill,
} from "@/components/initiatives/parts";
import { initiativesPage } from "@/content/copy";
import { cn } from "@/lib/cn";
import { getProjectView } from "@/lib/cms";
import { initiativePath } from "@/lib/initiatives";

type Props = { params: Promise<{ slug: string; project: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, project } = await params;
  const view = await getProjectView(slug, project);
  if (!view.visible || !view.project) return { title: initiativesPage.title };
  return { title: `${view.project.title} · ${view.project.initiative.name}`, description: view.project.summary };
}

/** One project under an initiative, with its updates and reports. */
export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: Props) {
  const { slug, project } = await params;
  const view = await getProjectView(slug, project);
  if (!view.visible || !view.project) notFound();
  const p = view.project;
  const parent = initiativePath(p.initiative.slug);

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
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap gap-2 text-sm text-[#5e4e63]">
              <li>
                <Link href="/initiatives" className="underline underline-offset-4 hover:text-legacy">
                  {initiativesPage.title}
                </Link>
                <span aria-hidden="true"> /</span>
              </li>
              <li>
                <Link href={parent} className="underline underline-offset-4 hover:text-legacy">
                  {p.initiative.name}
                </Link>
              </li>
            </ol>
          </nav>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_minmax(0,560px)] lg:items-start lg:gap-16">
            <div className="flex flex-col items-start gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <StageBadge stage={p.stage} />
                {p.location && <span className="text-sm font-medium text-[#5e4e63]">{p.location}</span>}
              </div>
              <h1
                id="page-title"
                className="font-editorial text-5xl leading-[1] font-normal text-[#0c082c] sm:text-7xl lg:text-[76px]"
              >
                {p.title}
              </h1>
              <p className="text-lg leading-[1.7] text-[#4e3e55] sm:text-[19px]">{p.summary}</p>
              <Link
                href={{ pathname: "/honor", query: { initiative: p.initiative.slug } }}
                className={cn(pill, "bg-sand px-[26px] py-4 font-medium text-ink-deep hover:bg-[#e2c793]")}
              >
                {initiativesPage.support.button} <Arrow />
                <span className="sr-only">: {p.initiative.name}</span>
              </Link>
            </div>
            <PhotoArea
              photo={p.photo}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] overflow-hidden rounded-[20px]"
            />
          </div>
        </div>
      </section>

      {(p.description.length > 0 || p.gallery.length > 0) && (
        <section aria-labelledby="about" className="py-16 sm:py-20">
          <div className={cn(impactContainer, "grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16")}>
            <div>
              <SectionTitle id="about">About this project</SectionTitle>
              <Paragraphs items={p.description} className="mt-6 text-lg leading-[1.7] text-[#4e3e55]" />
            </div>
            <Gallery photos={p.gallery} label={`Photographs: ${p.title}`} />
          </div>
        </section>
      )}

      {p.updates.length > 0 && (
        <section aria-labelledby="updates" className="bg-[#faf6ef] py-16 sm:py-20">
          <div className={impactContainer}>
            <SectionTitle id="updates">Project updates</SectionTitle>
            <div className="mt-10">
              <UpdatesList updates={p.updates} />
            </div>
          </div>
        </section>
      )}

      {p.reports.length > 0 && (
        <section aria-labelledby="reports" className="py-16 sm:py-20">
          <div className={impactContainer}>
            <SectionTitle id="reports">Impact reports</SectionTitle>
            <div className="mt-10">
              <ReportsList reports={p.reports} />
            </div>
          </div>
        </section>
      )}

      <div className={cn(impactContainer, "pb-20")}>
        <Link href={parent} className="border-b-[1.5px] border-[#c9a24a] pb-1 text-[15px] font-semibold text-[#3b0f48]">
          <span aria-hidden="true">←</span> All of {p.initiative.name}
        </Link>
      </div>
    </div>
  );
}
