import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHero } from "@/components/ui/PageHero";
import { honorPage } from "@/content/copy";

export const metadata: Metadata = { title: honorPage.otherWays.title, description: honorPage.otherWays.paragraphs[0] };

/**
 * Other Ways to Give (client notes §11). No account numbers or payment
 * instructions are shown until the administrator publishes approved ones.
 */
export default function OtherWaysToGivePage() {
  return (
    <>
      <PageHero eyebrow="Honor Her Legacy" title={honorPage.otherWays.title} />
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-14 text-lg text-ink/85 sm:px-6 sm:py-20 lg:px-8">
        {honorPage.otherWays.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <Notice title="Protect yourself">
          Never send money to account details you received from anyone other than this website or the memorial fund
          administration.
        </Notice>
        <div className="flex flex-wrap gap-4 pt-4">
          <ButtonLink href="/contact" arrow>
            Contact Us
          </ButtonLink>
          <ButtonLink href="/contribution-policy" variant="outline-dark">
            Contribution Policy
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
