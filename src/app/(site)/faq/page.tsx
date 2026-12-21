import { SectionInPreparation, inPreparationMetadata } from "@/components/ui/SectionInPreparation";

const purpose = "Answers to common questions about the memorial, the memorial fund and contributions.";

export const metadata = inPreparationMetadata("Frequently Asked Questions", purpose);

/** Frequently Asked Questions (client brief §7, §11). Answers arrive with the Memorial Fund content. */
export default function FaqPage() {
  return (
    <SectionInPreparation
      eyebrow="The Memorial Fund"
      title="Frequently Asked Questions"
      purpose={purpose}
      notice="Answers will be published here once the family has approved them. If you have a question in the meantime, please contact us."
      related={[
        { label: "Contact Us", href: "/contact" },
        { label: "Contribution Policy", href: "/contribution-policy" },
      ]}
    />
  );
}
