import type { Metadata } from "next";
import { Suspense } from "react";
import { HonorCheckout } from "@/components/honor/HonorCheckout";
import { PageHero } from "@/components/ui/PageHero";
import { honorPage } from "@/content/copy";
import { getSiteSettings, getSupportableInitiative, type SiteSettings } from "@/lib/cms";

export const metadata: Metadata = { title: "Honor Her Legacy", description: honorPage.intro[0] };

/** Honor Her Legacy, the contribution page (PRD §8.2, §9.3): amount → details → review and secure payment. */
export default async function HonorPage({ searchParams }: PageProps<"/honor">) {
  const settings = await getSiteSettings();
  return (
    <>
      <PageHero eyebrow="Contribute" title={honorPage.title}>
        <p className="font-display text-2xl italic">{honorPage.subtitle}</p>
      </PageHero>
      <section
        aria-label="About contributions"
        className="mx-auto max-w-3xl space-y-4 px-4 pt-14 text-lg text-ink/85 sm:px-6 sm:pt-20"
      >
        {honorPage.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
      <div className="mx-auto grid max-w-site gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:px-8">
        <div>
          <h2 className="mb-2 text-4xl text-ink">{honorPage.makeTitle}</h2>
          <p className="mb-8 text-ink/80">{honorPage.anonymous}</p>
          <Suspense fallback={<div className="min-h-96" aria-hidden="true" />}>
            <Checkout settings={settings} searchParams={searchParams} />
          </Suspense>
        </div>
        <aside className="space-y-6 lg:pt-1">
          <section aria-labelledby="intl-title" className="rounded-2xl bg-royal-deep p-6 text-white">
            <h2 id="intl-title" className="font-display text-2xl">
              {honorPage.international.title}
            </h2>
            {honorPage.international.paragraphs.map((p) => (
              <p key={p} className="mt-3 text-white/90">
                {p}
              </p>
            ))}
            <p className="mt-4 font-semibold">{honorPage.international.optionsIntro}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-white/90">
              {honorPage.international.options.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/85">{honorPage.international.note}</p>
            <p className="mt-2 text-sm text-white/85">
              {honorPage.international.help}{" "}
              <a className="text-gold-light underline underline-offset-4" href="/contact">
                Contact us
              </a>
            </p>
          </section>
          <section
            aria-labelledby="privacy-title"
            className="rounded-2xl bg-white p-6 text-sm text-ink/80 shadow-sm ring-1 ring-ink/5"
          >
            <h2 id="privacy-title" className="font-display text-2xl text-ink">
              {honorPage.privacy.title}
            </h2>
            <div className="mt-3 space-y-2">
              {honorPage.privacy.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-3">
              See the{" "}
              <a className="text-violet underline underline-offset-4" href="/contribution-policy">
                Contribution Policy
              </a>{" "}
              and{" "}
              <a className="text-violet underline underline-offset-4" href="/privacy">
                Privacy Policy
              </a>
              .
            </p>
          </section>
          <section
            aria-labelledby="other-ways-title"
            className="rounded-2xl bg-white p-6 text-sm text-ink/80 shadow-sm ring-1 ring-ink/5"
          >
            <h2 id="other-ways-title" className="font-display text-2xl text-ink">
              {honorPage.otherWays.title}
            </h2>
            <p className="mt-3">{honorPage.otherWays.paragraphs[0]}</p>
            <a className="mt-3 inline-block text-violet underline underline-offset-4" href="/other-ways-to-give">
              See other ways to give
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}

/** Reads "?initiative=" (from "Support this initiative") inside the Suspense boundary. */
async function Checkout({
  settings,
  searchParams,
}: {
  settings: SiteSettings;
  searchParams: PageProps<"/honor">["searchParams"];
}) {
  const raw = (await searchParams).initiative;
  const initiative = await getSupportableInitiative(typeof raw === "string" ? raw : null);
  return (
    <HonorCheckout
      currencies={settings.currencies}
      paymentsEnabled={settings.flags.paymentsEnabled}
      limits={settings.customAmount}
      disclosures={settings.disclosures}
      initiative={initiative}
    />
  );
}
