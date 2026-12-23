import type { Metadata } from "next";
import { ShareMemoryDialog } from "@/components/forms/ShareDialog";
import { MemoryCard } from "@/components/home/Sections";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow, ShareStrip, StripNotice } from "@/components/ui/PageKit";
import { memoriesPage } from "@/content/copy";
import { getApprovedMemories, getHomeCopy, getSiteSettings } from "@/lib/cms";

export const metadata: Metadata = { title: memoriesPage.title, description: memoriesPage.intro[0] };

/**
 * Tributes & Memories (PRD §11; client brief §5). Like the gallery, an
 * invitation strip comes first and its button opens the memory form in a
 * pop-up; approved tributes follow. Links to /tributes#share open the form.
 */
export default async function TributesPage() {
  const [approved, settings, home] = await Promise.all([getApprovedMemories(60), getSiteSettings(), getHomeCopy()]);
  const { share, wall } = memoriesPage;
  return (
    <>
      <PageHero eyebrow="Tributes & Memories" title={memoriesPage.title} straight>
        <div className="space-y-3">
          {memoriesPage.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageHero>

      <ShareStrip eyebrow={share.eyebrow} title={share.title} titleId="share-strip-title" body={share.body}>
        {settings.flags.memorySubmissionsEnabled ? (
          <ShareMemoryDialog
            label={share.button}
            title={share.dialogTitle}
            intro={memoriesPage.review}
            photosEnabled={settings.flags.photoSubmissionsEnabled}
          />
        ) : (
          <StripNotice>{memoriesPage.notYetOpen}</StripNotice>
        )}
      </ShareStrip>

      <section aria-labelledby="wall-title" className="mx-auto max-w-site px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Eyebrow>{wall.eyebrow}</Eyebrow>
        <h2 id="wall-title" className="mt-2 text-4xl text-ink sm:text-5xl">
          {wall.title}
        </h2>
        {approved.length > 0 ? (
          <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5 [&>li]:break-inside-avoid">
            {approved.map((m) => (
              <li key={m.id} className="mb-5 break-inside-avoid">
                <MemoryCard memory={m} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-violet/30 bg-white/70 px-6 py-12 text-center">
            <span aria-hidden="true" className="font-display text-6xl leading-none text-gold">
              “
            </span>
            <p className="font-display text-2xl text-ink/80 italic sm:text-3xl">{home.memories.empty}</p>
          </div>
        )}
        <p className="mx-auto mt-16 max-w-2xl text-center text-sm text-ink/70">{memoriesPage.moderation}</p>
      </section>
    </>
  );
}
