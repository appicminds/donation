import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { memorialFundPage } from "@/content/copy";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "The Memorial Fund", description: memorialFundPage.about[0] };

/**
 * The Memorial Fund (client notes §4–6). Describes the fund in the family's
 * words only; it is not presented as a registered charity.
 */
export default function MemorialFundPage() {
  const { purpose } = memorialFundPage;
  const pillars = [
    { title: "Our Mission", text: memorialFundPage.mission },
    { title: "Our Vision", text: memorialFundPage.vision },
    { title: "Our Commitment", text: memorialFundPage.commitment },
  ];
  return (
    <>
      <PageHero eyebrow={memorialFundPage.eyebrow} title={memorialFundPage.title}>
        <p className="font-display text-2xl italic">{memorialFundPage.subtitle}</p>
      </PageHero>

      <section
        aria-label="About the fund"
        className="mx-auto max-w-3xl space-y-5 px-4 py-14 text-lg text-ink/85 sm:px-6 sm:py-20"
      >
        {memorialFundPage.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>

      <section aria-labelledby="mission-title" className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <h2 id="mission-title" className="sr-only">
          Mission, vision and commitment
        </h2>
        <ul className="mx-auto grid max-w-site gap-6 md:grid-cols-3">
          {pillars.map((p) => (
            <li key={p.title} className="rounded-2xl border-t-4 border-gold bg-cream/40 p-6">
              <h3 className="font-display text-3xl text-ink">{p.title}</h3>
              <p className="mt-3 text-ink/85">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="purpose-title" className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="eyebrow text-violet">Purpose of Contributions</p>
        <h2 id="purpose-title" className="mt-3 text-4xl text-ink sm:text-5xl">
          {purpose.title}
        </h2>
        <p className="mt-6 text-lg text-ink/85">{purpose.intro}</p>
        <p className="mt-6 text-lg font-semibold text-ink">{purpose.listIntro}</p>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-lg text-ink/85">
          {purpose.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        <div className="mt-6 space-y-4 text-lg text-ink/85">
          {purpose.closing.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <ButtonLink href={site.primaryCta.href} arrow>
            {site.primaryCta.label}
          </ButtonLink>
          <ButtonLink href="/contribution-policy" variant="outline-dark">
            Contribution Policy
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
