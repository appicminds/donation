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
  // Section 2 shows a family photograph other than the hero portrait when the gallery has one.
  const rememberingPhoto = photos.find((p) => p.src !== portrait.src) ?? portrait;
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
      />
      <MemoriesSection
        c={copy.memories}
        memories={memories}
        submissionsOpen={settings.flags.memorySubmissionsEnabled}
        photosEnabled={settings.flags.photoSubmissionsEnabled}
      />
      <GallerySection c={copy.gallery} photos={photos} />
      <FinalCtaSection c={copy.finalCta} />
    </>
  );
}
