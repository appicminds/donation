import { SectionInPreparation, inPreparationMetadata } from "@/components/ui/SectionInPreparation";

const purpose =
  "Why the Comfort Kwaw Memorial Fund was established, its mission and vision, and how contributions are used.";

export const metadata = inPreparationMetadata("The Memorial Fund", purpose);

/**
 * The Memorial Fund (client brief §7). Must not describe the fund as a
 * registered charity until its legal status is established and approved.
 */
export default function MemorialFundPage() {
  return (
    <SectionInPreparation
      eyebrow="Comfort Kwaw Memorial Fund"
      title="The Memorial Fund"
      purpose={purpose}
      notice="Details of the fund's purpose, administration and approved memorial initiatives will be published here once the family and legal advisers have confirmed them."
      related={[
        { label: "Contribution Policy", href: "/contribution-policy" },
        { label: "Frequently Asked Questions", href: "/faq" },
        { label: "Other Ways to Give", href: "/other-ways-to-give" },
      ]}
    />
  );
}
