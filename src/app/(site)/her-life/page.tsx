import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { herLifePage } from "@/content/copy";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Her Life & Story", description: herLifePage.subtitle };

/** Her Life & Story (client notes §2), her son's letter (§7) and the family's message (§8). */
export default function HerLifePage() {
  const { son, family } = herLifePage;
  return (
    <>
      <PageHero eyebrow={herLifePage.eyebrow} title={herLifePage.title}>
        <p className="font-display text-2xl italic">{herLifePage.subtitle}</p>
      </PageHero>

      <section
        aria-label="Her story"
        className="mx-auto max-w-3xl space-y-5 px-4 py-14 text-lg text-ink/85 sm:px-6 sm:py-20"
      >
        {herLifePage.story.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>

      <section aria-labelledby="son-title" className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow text-violet">{son.eyebrow}</p>
          <h2 id="son-title" className="mt-3 text-4xl text-ink sm:text-5xl">
            {son.title}
          </h2>
          <div className="mt-8 space-y-4 font-display text-2xl leading-relaxed text-ink/90 italic">
            {son.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-8 text-lg text-ink/80">{son.signatureNote},</p>
          <p className="font-display text-2xl text-ink">{son.signature}</p>
        </div>
      </section>

      <section aria-labelledby="family-title" className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="eyebrow text-violet">{family.eyebrow}</p>
        <h2 id="family-title" className="mt-3 text-4xl text-ink sm:text-5xl">
          {family.title}
        </h2>
        <div className="mt-8 space-y-4 text-lg text-ink/85">
          {family.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="mt-8 text-lg text-ink/80">{family.signoff}</p>
        <p className="font-display text-2xl text-ink">{family.signature}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <ButtonLink href={site.primaryCta.href} arrow>
            {site.primaryCta.label}
          </ButtonLink>
          <ButtonLink href="/tributes#share" variant="outline-dark">
            Share Your Memory
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
