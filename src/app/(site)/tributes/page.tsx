import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHero } from "@/components/ui/PageHero";
import { memoriesPage } from "@/content/copy";
import { MemoryForm } from "@/components/forms/Forms";
import { MemoryCard } from "@/components/home/Sections";
import { getApprovedMemories, getHomeCopy, getSiteSettings } from "@/lib/cms";

export const metadata: Metadata = { title: memoriesPage.title, description: memoriesPage.intro[0] };

/** Tributes & Memories (PRD §11; client brief §5). Shows approved tributes only. */
export default async function TributesPage() {
  const [approved, settings, home] = await Promise.all([getApprovedMemories(60), getSiteSettings(), getHomeCopy()]);
  return (
    <>
      <PageHero eyebrow="Tributes & Memories" title={memoriesPage.title}>
        <div className="space-y-3">
          {memoriesPage.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageHero>
      <div className="mx-auto max-w-site px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {approved.length > 0 && (
          // Masonry columns: each card keeps its own height, with or without a photo.
          <ul className="gap-5 sm:columns-2 lg:columns-3">
            {approved.map((m) => (
              <li key={m.id} className="mb-5 break-inside-avoid">
                <MemoryCard memory={m} />
              </li>
            ))}
          </ul>
        )}
        {approved.length === 0 && (
          <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-violet/30 bg-white/70 px-6 py-12 text-center">
            <span aria-hidden="true" className="font-display text-6xl leading-none text-gold">
              “
            </span>
            <p className="font-display text-2xl text-ink/80 italic sm:text-3xl">{home.memories.empty}</p>
          </div>
        )}

        <section id="share" aria-labelledby="share-title" className="mx-auto mt-16 max-w-2xl scroll-mt-24">
          <h2 id="share-title" className="text-4xl text-ink">
            Share Your Memory
          </h2>
          <p className="mt-3 text-ink/80">{memoriesPage.review}</p>
          {settings.flags.memorySubmissionsEnabled ? (
            <div className="mt-8">
              <MemoryForm photosEnabled={settings.flags.photoSubmissionsEnabled} />
            </div>
          ) : (
            <>
              <p className="mt-3 text-ink/80">{memoriesPage.moderation}</p>
              <Notice className="mt-6">{memoriesPage.notYetOpen}</Notice>
              <ButtonLink href="/her-life" variant="outline-dark" arrow className="mt-8">
                Discover Her Story
              </ButtonLink>
            </>
          )}
        </section>
      </div>
    </>
  );
}
