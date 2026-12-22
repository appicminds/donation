import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Accent, Dove, Eyebrow, QuoteBand, RuledLead, SplitHero, Sprig, frame, h2Big } from "@/components/ui/PageKit";
import { herLifePage } from "@/content/copy";
import { galleryPhotos } from "@/content/gallery";
import { portrait, site } from "@/content/site";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Her Life & Story", description: herLifePage.subtitle };

const photo = (id: string) => galleryPhotos.find((p) => p.id === id) ?? galleryPhotos[0];

/** The son's letter ends on short lines; they are set larger, as a closing. */
const CLOSING_LINES = 3;

/**
 * Her Life & Story (client notes §2), her son's letter (§7) and the family's
 * message (§8). Laid out like the home page: an arched portrait hero, her
 * story in short chapters beside her photographs, a quotation band, the letter
 * on a paper card and the family's message.
 */
export default function HerLifePage() {
  const { son, family } = herLifePage;
  const letterBody = son.paragraphs.slice(0, -CLOSING_LINES);
  const letterClose = son.paragraphs.slice(-CLOSING_LINES);
  const garden = photo("garden");

  return (
    <>
      <SplitHero eyebrow={herLifePage.eyebrow} title={herLifePage.title} split={2} photo={photo("kente")}>
        <RuledLead>{herLifePage.subtitle}</RuledLead>
        <p className="mt-6 text-[19px] leading-[30px] text-cream/90">{herLifePage.lead}</p>
      </SplitHero>

      {/* Her story: photographs on one side, four short chapters on the other. */}
      <section aria-labelledby="story-title" className="relative overflow-hidden bg-white py-20 sm:py-[100px]">
        <Sprig className="top-24 right-[-20px] hidden -scale-x-100 sm:block" />
        <div className={cn(frame, "grid gap-14 lg:grid-cols-[minmax(0,460px)_1fr] lg:gap-20")}>
          <div className="relative mx-auto w-full max-w-[460px] lg:sticky lg:top-28 lg:self-start">
            <Image
              src={garden.src}
              alt={garden.alt}
              width={garden.width}
              height={garden.height}
              sizes="(min-width: 1024px) 380px, 80vw"
              className="aspect-[4/5] w-[82%] rounded-[14px] object-cover shadow-[3px_13px_60px_-30px_#08132c73]"
            />
            <Image
              src={portrait.src}
              alt={portrait.alt}
              width={portrait.width}
              height={portrait.height}
              sizes="(min-width: 1024px) 230px, 46vw"
              className="absolute right-0 bottom-[-36px] aspect-square w-[50%] rounded-[14px] border-[6px] border-white object-cover shadow-xl"
            />
            <p
              aria-hidden="true"
              className="absolute top-[58%] left-[-8px] rounded-[10px] bg-violet px-5 py-3 font-display text-[26px] leading-[1.3] text-gold italic sm:left-[-28px]"
            >
              Forever loved
            </p>
          </div>

          <div className="pt-6 lg:pt-0">
            <Eyebrow>{herLifePage.chaptersEyebrow}</Eyebrow>
            <h2 id="story-title" className={cn(h2Big, "mt-5")}>
              <Accent text={herLifePage.chaptersTitle} split={2} />
            </h2>
            <ol className="mt-10 border-t border-ink/10">
              {herLifePage.chapters.map((c, i) => (
                <li key={c.title} className="grid gap-3 border-b border-ink/10 py-8 sm:grid-cols-[88px_1fr] sm:gap-6">
                  <span aria-hidden="true" className="font-display text-5xl leading-none text-gold-deep italic">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-3xl leading-tight text-ink">{c.title}</h3>
                    <p className="mt-3 text-[18px] leading-[30px] text-body">{c.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <QuoteBand label="Her story" quote={herLifePage.quote} caption={herLifePage.quoteCaption} />

      {/* Her son's letter, set as a letter on paper. */}
      <section aria-labelledby="son-title" className="relative overflow-hidden bg-ivory py-20 sm:py-[100px]">
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <Eyebrow>{son.eyebrow}</Eyebrow>
            <h2 id="son-title" className={cn(h2Big, "mt-5")}>
              <Accent text={son.title} split={2} />
            </h2>
          </div>

          <article className="relative mt-12 overflow-hidden rounded-[20px] border-t-4 border-gold bg-white px-6 py-12 shadow-[3px_13px_80px_-30px_#08132c73] sm:px-14 sm:py-16">
            <Dove className="absolute top-8 right-8 h-[120px] w-[120px] -scale-x-100 opacity-10" sizes="174px" />
            <span aria-hidden="true" className="block font-display text-8xl leading-[0.6] text-gold">
              “
            </span>
            <div className="relative mt-4 space-y-5 font-display text-[clamp(1.35rem,2.2vw,1.65rem)] leading-[1.55] text-ink/90 italic">
              {letterBody.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="relative mt-10 space-y-2 border-l-2 border-gold pl-6 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-snug text-violet italic">
              {letterClose.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <footer className="relative mt-12 flex items-center gap-4">
              <Image
                src={portrait.src}
                alt=""
                width={portrait.width}
                height={portrait.height}
                sizes="64px"
                className="size-16 rounded-full border-2 border-gold object-cover"
              />
              <div>
                <p className="text-[15px] text-mauve">{son.signatureNote},</p>
                <p className="font-display text-3xl leading-tight text-ink">{son.signature}</p>
              </div>
            </footer>
          </article>
        </div>
      </section>

      {/* The family's message. */}
      <section aria-labelledby="family-title" className="relative overflow-hidden bg-white py-20 sm:py-[100px]">
        <Sprig className="bottom-6 left-[-24px] hidden sm:block" />
        <div className={cn(frame, "grid gap-10 lg:grid-cols-[minmax(0,480px)_1fr] lg:gap-20")}>
          <div className="flex flex-col items-start">
            <Eyebrow>{family.eyebrow}</Eyebrow>
            <h2 id="family-title" className={cn(h2Big, "mt-5")}>
              <Accent text={family.title} split={2} />
            </h2>
            <div className="mt-10 hidden lg:block">
              <p className="text-[17px] text-mauve">{family.signoff}</p>
              <p className="font-display text-4xl text-ink">{family.signature}</p>
            </div>
          </div>
          <div>
            <p className="font-display text-[clamp(1.6rem,2.6vw,2rem)] leading-[1.35] text-navy italic">
              {family.paragraphs[0]}
            </p>
            <div className="mt-6 space-y-5 text-[18px] leading-[30px] text-body">
              {family.paragraphs.slice(1).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-8 lg:hidden">
              <p className="text-[17px] text-mauve">{family.signoff}</p>
              <p className="font-display text-4xl text-ink">{family.signature}</p>
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              <ButtonLink href={site.primaryCta.href} arrow>
                {site.primaryCta.label}
              </ButtonLink>
              <ButtonLink href="/tributes#share" variant="outline-dark">
                Share Your Memory
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
