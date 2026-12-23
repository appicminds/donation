import { Hero } from "@/components/home/Hero";
import { ImpactSection } from "@/components/home/Impact";
import {
  AboutFundSection,
  FamilySection,
  FinalCtaSection,
  GallerySection,
  HerLifeSection,
  HonorSection,
  LegacyValuesSection,
  MemoriesSection,
  PurposeSection,
} from "@/components/home/Sections";
import { REMEMBERING_PHOTO_ID } from "@/content/gallery";
import { portrait } from "@/content/site";
import {
  getApprovedMemories,
  getGalleryPhotos,
  getHomeCopy,
  getImpactView,
  getLegacyCopy,
  getSiteSettings,
} from "@/lib/cms";

/**
 * Homepage, in the order of the revised Figma home page (node 18:149). "Her
 * Legacy in Action" and the purpose of contributions appear once approved.
 * The footer is global.
 */
export default async function HomePage() {
  const [copy, legacy, settings, memories, photos, impact] = await Promise.all([
    getHomeCopy(),
    getLegacyCopy(),
    getSiteSettings(),
    getApprovedMemories(3),
    getGalleryPhotos(),
    getImpactView(3),
  ]);
  // Her Life & Story shows the garden photograph from the design, else another family photograph than the hero portrait.
  const herLifePhoto =
    photos.find((p) => p.id === REMEMBERING_PHOTO_ID) ?? photos.find((p) => p.src !== portrait.src) ?? portrait;
  return (
    <>
      <Hero />
      {impact.visible && (
        <ImpactSection
          c={copy.impact}
          stats={impact.stats}
          initiatives={impact.initiatives}
          previewOnly={impact.previewOnly}
        />
      )}
      <HerLifeSection c={copy.remembering} photo={herLifePhoto} />
      <LegacyValuesSection c={legacy} />
      <AboutFundSection />
      <PurposeSection c={copy.purpose} approved={settings.flags.missionCopyApproved} />
      <HonorSection
        c={copy.honor}
        currencies={settings.currencies}
        limits={settings.customAmount}
        recurring={settings.flags.recurringEnabled}
        padTop={!settings.flags.missionCopyApproved}
      />
      <FamilySection />
      <MemoriesSection c={copy.memories} memories={memories} />
      <GallerySection c={copy.gallery} photos={photos} />
      <FinalCtaSection />
    </>
  );
}
