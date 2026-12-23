import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SharePhotoDialog } from "@/components/forms/ShareDialog";
import { PageHero } from "@/components/ui/PageHero";
import { ShareStrip, StripNotice } from "@/components/ui/PageKit";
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
      <PageHero eyebrow="Memorial Gallery" title={galleryPage.title} straight>
        <div className="space-y-3">
          {galleryPage.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </PageHero>

      <ShareStrip eyebrow={share.eyebrow} title={share.title} titleId="share-strip-title" body={share.body}>
        {settings.flags.photoSubmissionsEnabled ? (
          <SharePhotoDialog label={share.button} />
        ) : (
          <StripNotice>{share.notYetOpen}</StripNotice>
        )}
      </ShareStrip>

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
