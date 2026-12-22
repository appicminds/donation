import type { Metadata } from "next";
import Image from "next/image";
import { FamilySection } from "@/components/home/Sections";
import { Accent, Eyebrow, QuoteBand, RuledLead, SplitHero, Sprig, frame, h2Big } from "@/components/ui/PageKit";
import { herLifePage } from "@/content/copy";
import { galleryPhotos } from "@/content/gallery";
import { portrait } from "@/content/site";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Her Life & Story", description: herLifePage.subtitle };

const photo = (id: string) => galleryPhotos.find((p) => p.id === id) ?? galleryPhotos[0];

/**
 * Her Life & Story (client notes §2), her son's letter (§7) and the family's
 * message (§8). Laid out like the home page: an arched portrait hero, her
 * story in short chapters beside her photographs, a quotation band, then the
 * home page's "From Her Family" section (the son's letter and the family's message).
 */
export default function HerLifePage() {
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

      {/* The same "From Her Family" section as the home page: the son's letter beside the family's message. */}
      <FamilySection />
    </>
  );
}
