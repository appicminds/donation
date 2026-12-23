import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { HonorCheckout } from "@/components/honor/HonorCheckout";
import { AccentTitle } from "@/components/ui/AccentTitle";
import { honorPage } from "@/content/copy";
import { cn } from "@/lib/cn";
import { visitorCurrency } from "@/lib/geo";
import { getSiteSettings, getSupportableInitiative, type SiteSettings } from "@/lib/cms";

export const metadata: Metadata = { title: "Honor Her Legacy", description: honorPage.intro[0] };

/** Figma frame container: 1400px wide with 40px side padding. */
const container = "relative mx-auto max-w-figma px-4 sm:px-6 lg:px-10";

const PAYMENT_ICONS = [
  { src: "icon-card.svg", width: 23.9141 },
  { src: "icon-mobile.svg", width: 28 },
  { src: "icon-bank.svg", width: 25.8984 },
  { src: "icon-globe.svg", width: 20.1016 },
  { src: "icon-more.svg", width: 16.1562 },
] as const;

/** Privacy points after the opening line; the tax point gets the info mark, the contact point the envelope. */
const privacyIcon = (i: number, count: number) =>
  i === count - 1 ? "icon-mail.svg" : i === count - 2 ? "icon-info.svg" : "icon-check.svg";

const link = "font-semibold text-royal underline underline-offset-4 hover:text-accent";

/**
 * Honor Her Legacy, the contribution page (PRD §8.2, §9.3), built to Figma
 * node 94:3487: amount → details → review and secure payment.
 */
export default async function HonorPage({ searchParams }: PageProps<"/honor">) {
  const settings = await getSiteSettings();
  const { international, privacy, otherWays } = honorPage;
  const [privacyLead, ...privacyPoints] = privacy.paragraphs;
  return (
    <>
      {/* Hero, node 94:4085: the header's glow and light rays continue behind the intro and arched portrait. */}
      <section
        aria-labelledby="page-title"
        className="relative overflow-hidden bg-glow rays text-white [--rays-pos:center_calc(var(--header-h)*-1)] [--rays-size:auto_1056px]"
      >
        <div
          className={cn(
            container,
            "grid gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,450.9px)] lg:items-center lg:gap-20",
          )}
        >
          <div className="flex flex-col gap-7">
            <p className="eyebrow-figma tracking-[0.28em] text-gold-pale">Contribute</p>
            <h1
              id="page-title"
              className="font-display text-[clamp(3.75rem,8.4vw,7.56rem)] leading-[0.92] tracking-[-0.01em]"
            >
              <AccentTitle text={honorPage.title} split={1} accentClassName="text-gold-pale" />
            </h1>
            <p className="font-display text-[clamp(1.5rem,2.1vw,1.875rem)] leading-[1.25] text-periwinkle italic">
              {honorPage.subtitle}
            </p>
            <div className="flex max-w-[640px] flex-col gap-4 border-t border-ivory/18 pt-3 text-[18px] leading-7 text-haze">
              {honorPage.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <figure className="mx-auto flex w-full max-w-[450.9px] flex-col items-center gap-[18px]">
            <div className="w-full rounded-t-[240px] rounded-b-[8px] border border-gold p-[14px]">
              <Image
                src="/images/figma/honor/comfort-kente-arch.jpg"
                alt="Comfort Kwaw smiling, wearing kente"
                width={768}
                height={1024}
                fetchPriority="high"
                loading="eager"
                sizes="(min-width: 1024px) 423px, 90vw"
                className="aspect-[422.9/526.13] w-full rounded-t-[226px] rounded-b-[4px] object-cover"
              />
            </div>
            <figcaption className="font-display text-[22px] text-gold italic">
              Forever Loved. Forever Remembered.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Make a Contribution, node 94:4124. */}
      <section aria-labelledby="make-title" className="relative overflow-hidden bg-ivory py-16 sm:py-[100px]">
        <div className={container}>
          <h2
            id="make-title"
            className="mb-[42px] font-display text-[clamp(3rem,5vw,4.5rem)] leading-none text-heading"
          >
            <AccentTitle text={honorPage.makeTitle} split={1} accentClassName="text-accent" />
          </h2>
          <Suspense fallback={<div className="min-h-96" aria-hidden="true" />}>
            <Checkout settings={settings} searchParams={searchParams} />
          </Suspense>
        </div>
        <Image
          src="/images/figma/lilac-sprig.png"
          alt=""
          aria-hidden="true"
          width={1161}
          height={1354}
          sizes="153px"
          className="pointer-events-none absolute right-[-5px] bottom-[38px] hidden h-[179px] w-[153px] -scale-x-100 object-cover opacity-40 xl:block"
        />
      </section>

      {/* A Legacy Without Borders, node 94:4201. */}
      <section aria-labelledby="intl-title" className="border-t border-card-line bg-white py-16 sm:py-[100px]">
        <div className={cn(container, "grid gap-12 lg:grid-cols-[minmax(0,563.6px)_minmax(0,1fr)] lg:gap-20")}>
          <div className="flex flex-col gap-[22px]">
            <h2 id="intl-title" className="font-display text-[clamp(2.75rem,4.45vw,4rem)] leading-none text-heading">
              <AccentTitle text={international.title} split={2} accentClassName="text-accent" />
            </h2>
            {international.paragraphs.map((p) => (
              <p key={p} className="text-[18px] leading-[1.7] text-soft">
                {p}
              </p>
            ))}
            <p className="pt-2 text-[15px] leading-6 text-soft-muted">
              {international.help}{" "}
              <Link className={link} href="/contact">
                Contact us
              </Link>
            </p>
          </div>
          <div className="flex flex-col gap-[18px]">
            <h3 className="eyebrow-figma text-bronze">{international.optionsIntro.replace(/:$/, "")}</h3>
            <ul className="grid gap-3 sm:grid-cols-3">
              {international.options.map((o, i) => (
                <li
                  key={o}
                  className="flex min-h-20 items-center gap-3.5 rounded-[14px] border border-card-line bg-ivory p-5"
                >
                  <Image
                    src={`/images/figma/honor/${PAYMENT_ICONS[i % PAYMENT_ICONS.length].src}`}
                    alt=""
                    width={PAYMENT_ICONS[i % PAYMENT_ICONS.length].width}
                    height={28}
                    unoptimized
                    className="h-7 shrink-0"
                  />
                  <span className="text-base leading-[1.2] font-semibold text-heading">{o}</span>
                </li>
              ))}
            </ul>
            <p className="pt-1 text-[15px] leading-6 text-soft-muted">{international.note}</p>
          </div>
        </div>
      </section>

      {/* Privacy, Responsibility and Transparency, then Other Ways to Give (node 94:4243). */}
      <section aria-labelledby="privacy-title" className="bg-ivory py-16 sm:py-[100px]">
        <div className={container}>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,450.9px)_minmax(0,1fr)] lg:gap-20">
            <div className="flex flex-col gap-5">
              <h2
                id="privacy-title"
                className="font-display text-[clamp(2.5rem,3.9vw,3.5rem)] leading-[1.02] text-heading"
              >
                <AccentTitle text={privacy.title} split={2} accentClassName="text-accent" />
              </h2>
              <p className="text-[18px] leading-[1.7] text-soft">{privacyLead}</p>
              <p className="text-base text-soft-muted">
                See the{" "}
                <Link className={link} href="/contribution-policy">
                  Contribution Policy
                </Link>{" "}
                and{" "}
                <Link className={link} href="/privacy">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-[18px] border border-card-line bg-card-line sm:grid-cols-2">
              {privacyPoints.map((p, i) => (
                <li key={p} className="flex items-start gap-3.5 bg-white p-7">
                  <Image
                    src={`/images/figma/honor/${privacyIcon(i, privacyPoints.length)}`}
                    alt=""
                    width={22}
                    height={22}
                    unoptimized
                    className="mt-0.5 size-[22px] shrink-0"
                  />
                  <span className="text-base leading-[1.6] text-[#1a1a48]">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-[72px] flex flex-col gap-8 rounded-[20px] border border-[#e8d6a6] bg-[#f6ebcf] px-6 py-10 sm:px-12 sm:py-11 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex max-w-[720px] flex-col gap-3">
              <h2 className="font-display text-[clamp(2.25rem,3vw,2.75rem)] leading-[1.05] text-heading">
                <AccentTitle text={otherWays.title} split={1} accentClassName="text-bronze" />
              </h2>
              <p className="text-[17px] leading-[1.65] text-soft">{otherWays.paragraphs[0]}</p>
            </div>
            <Link
              href="/other-ways-to-give"
              className="inline-flex min-h-[53.5px] shrink-0 items-center self-start rounded-full bg-royal px-7 text-base font-semibold text-white transition-colors hover:bg-accent lg:self-center"
            >
              See other ways to give <span aria-hidden="true">&nbsp;→</span>
            </Link>
          </div>
        </div>
      </section>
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
  const [initiative, localCurrency] = await Promise.all([
    getSupportableInitiative(typeof raw === "string" ? raw : null),
    visitorCurrency(settings.currencies),
  ]);
  return (
    <HonorCheckout
      currencies={settings.currencies}
      paymentsEnabled={settings.flags.paymentsEnabled}
      limits={settings.customAmount}
      recurring={settings.flags.recurringEnabled}
      disclosures={settings.disclosures}
      initiative={initiative}
      localCurrency={localCurrency}
    />
  );
}
