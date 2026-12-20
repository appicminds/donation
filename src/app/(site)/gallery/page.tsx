import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SharePhotoDialog } from "@/components/gallery/SharePhotoDialog";
import { PageHero } from "@/components/ui/PageHero";
import { galleryPage } from "@/content/copy";
import { getGallerySections, getSiteSettings } from "@/lib/cms";

export const metadata: Metadata = { title: galleryPage.title, description: galleryPage.intro[1] };

/**
 * Memorial Gallery (PRD §11.3; client notes §10). An invitation to share
 * comes first, then the family's own photographs, then the photographs
 * shared by loved ones. The photo form opens in a pop-up.
 */
export default async function GalleryPage() {
  const [{ family, shared }, settings] = await Promise.all([getGallerySections(), getSiteSettings()]);
  const { share } = galleryPage;
  return (
    <>
      <PageHero eyebrow="Memorial Gallery" title={galleryPage.title}>
        <div className="space-y-3">
          {galleryPage.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-site px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <section
          id="share"
          aria-labelledby="share-strip-title"
          className="relative scroll-mt-28 overflow-hidden rounded-3xl bg-glow rays px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10"
        >
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow-figma text-label-honor">{share.eyebrow}</p>
              <h2 id="share-strip-title" className="mt-2 text-3xl sm:text-4xl">
                {share.title}
              </h2>
              <p className="mt-3 text-mist">{share.body}</p>
            </div>
            <div className="shrink-0">
              {settings.flags.photoSubmissionsEnabled ? (
                <SharePhotoDialog label={share.button} />
              ) : (
                <p className="rounded-full bg-white/10 px-5 py-3 text-sm text-white/90">{share.notYetOpen}</p>
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="mx-auto max-w-site space-y-16 px-4 py-14 sm:px-6 sm:space-y-20 sm:py-20 lg:px-8">
        <section aria-labelledby="family-photos-title">
          <p className="eyebrow-figma text-label">{galleryPage.family.eyebrow}</p>
          <h2 id="family-photos-title" className="mt-2 text-4xl text-ink sm:text-5xl">
            {galleryPage.family.title}
          </h2>
          <GalleryGrid photos={family} className="mt-8" />
        </section>

        <section aria-labelledby="shared-photos-title">
          <p className="eyebrow-figma text-label">{galleryPage.shared.eyebrow}</p>
          <h2 id="shared-photos-title" className="mt-2 text-4xl text-ink sm:text-5xl">
            {galleryPage.shared.title}
          </h2>
          <p className="mt-3 text-ink/80">{galleryPage.shared.body}</p>
          {shared.length > 0 ? (
            <GalleryGrid photos={shared} className="mt-8" />
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-violet/30 bg-white/60 px-6 py-12 text-center font-display text-2xl text-ink/80 italic">
              {galleryPage.shared.empty}
            </p>
          )}
        </section>

        <p className="mx-auto max-w-2xl text-center font-display text-3xl text-ink italic">{galleryPage.closing}</p>
      </div>
    </>
  );
}
