import { Hero } from "@/components/home/Hero";
import {
  FinalCtaSection,
  GallerySection,
  HonorSection,
  LegacySection,
  MemoriesSection,
  PurposeSection,
  RememberingSection,
} from "@/components/home/Sections";
import { REMEMBERING_PHOTO_ID } from "@/content/gallery";
import { portrait } from "@/content/site";
import { getApprovedMemories, getGalleryPhotos, getHomeCopy, getSiteSettings } from "@/lib/cms";

/** Homepage: the nine agreed sections in order (PRD §7). Section 9, the footer, is global. */
export default async function HomePage() {
  const [copy, settings, memories, photos] = await Promise.all([
    getHomeCopy(),
    getSiteSettings(),
    getApprovedMemories(4),
    getGalleryPhotos(),
  ]);
  // Section 2 shows the garden photograph from the design, else another family photograph than the hero portrait.
  const rememberingPhoto =
    photos.find((p) => p.id === REMEMBERING_PHOTO_ID) ?? photos.find((p) => p.src !== portrait.src) ?? portrait;
  return (
    <>
      <Hero />
      <RememberingSection c={copy.remembering} photo={rememberingPhoto} />
      <LegacySection c={copy.legacy} />
      <PurposeSection c={copy.purpose} approved={settings.flags.missionCopyApproved} />
      <HonorSection
        c={copy.honor}
        currencies={settings.currencies}
        limits={settings.customAmount}
        paymentsEnabled={settings.flags.paymentsEnabled}
        padTop={!settings.flags.missionCopyApproved}
      />
      <MemoriesSection c={copy.memories} memories={memories} />
      <GallerySection c={copy.gallery} photos={photos} />
      <FinalCtaSection c={copy.finalCta} />
    </>
  );
}
