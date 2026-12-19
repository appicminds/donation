import { SectionInPreparation, inPreparationMetadata } from "@/components/ui/SectionInPreparation";

const purpose =
  "The story of Comfort Kwaw's life: her childhood, family, education, teaching career and the milestones that shaped her.";

export const metadata = inPreparationMetadata("Her Life & Story", purpose);

/** Her Life & Story (client brief §2). Biography chapters arrive in Phase 2, edited by the administrator. */
export default function HerLifePage() {
  return (
    <SectionInPreparation
      eyebrow="In Loving Memory of Comfort Kwaw"
      title="Her Life & Story"
      purpose={purpose}
      notice="Her biography and historical photographs are being gathered and written with the family. They will be published here once the family has approved them."
      related={[
        { label: "Her Legacy", href: "/legacy" },
        { label: "Memorial Gallery", href: "/gallery" },
      ]}
    />
  );
}
