import { SectionInPreparation, inPreparationMetadata } from "@/components/ui/SectionInPreparation";

const purpose = "Personal letters, reflections and poems written in her memory by her children and family.";

export const metadata = inPreparationMetadata("Letters to Mummy", purpose);

/**
 * Letters to Mummy (client brief §4). Written by the family only: there is no
 * public submission form here. Tributes from visitors belong on /tributes.
 */
export default function LettersPage() {
  return (
    <SectionInPreparation
      eyebrow="From Her Children"
      title="Letters to Mummy"
      purpose={purpose}
      notice="The family's letters will be published here, each on its own page. This section is for the family only. To share your own memory of Comfort, please visit Tributes & Memories."
      related={[{ label: "Share a Memory", href: "/tributes#share" }]}
    />
  );
}
