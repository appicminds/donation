import { SectionInPreparation, inPreparationMetadata } from "@/components/ui/SectionInPreparation";

const purpose =
  "Ways to contribute outside the online form, such as bank transfer, international wire, mobile money or cheque.";

export const metadata = inPreparationMetadata("Other Ways to Give", purpose);

/**
 * Other Ways to Give (client brief §10). No account numbers or payment
 * instructions are shown until the administrator publishes approved ones.
 */
export default function OtherWaysToGivePage() {
  return (
    <SectionInPreparation
      eyebrow="Honor Her Legacy"
      title="Other Ways to Give"
      purpose={purpose}
      notice="Instructions for other ways to contribute will be published here once they are approved. Until then, please contact the family if you would like to contribute another way. Never send money to details you received from anyone other than this website."
      related={[
        { label: "Contact Us", href: "/contact" },
        { label: "Contribution Policy", href: "/contribution-policy" },
      ]}
    />
  );
}
