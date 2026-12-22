import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/forms/Forms";
import { Notice } from "@/components/ui/Notice";
import { PageHero } from "@/components/ui/PageHero";
import { Dove, Eyebrow } from "@/components/ui/PageKit";
import { contactPage } from "@/content/copy";
import { getSiteSettings } from "@/lib/cms";

export const metadata: Metadata = { title: "Contact Us", description: contactPage.intro };

/**
 * Contact (PRD §8.3; client notes §15). The form sits in a card beside an
 * indigo panel listing what the family can help with, followed by the other
 * ways to take part.
 */
export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <>
      <PageHero eyebrow="Contact Us" title={contactPage.title}>
        <p>{contactPage.intro}</p>
      </PageHero>

      <div className="mx-auto max-w-site px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid overflow-hidden rounded-[20px] bg-white shadow-[3px_13px_80px_-30px_#08132c73] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <aside
            aria-labelledby="help-title"
            className="relative overflow-hidden bg-glow rays px-6 py-10 text-cream sm:px-10 sm:py-12 [--rays-pos:71.6%_0] [--rays-size:auto_900px]"
          >
            <Dove className="absolute right-6 bottom-6 h-[90px] w-[90px] opacity-30" sizes="130px" />
            <div className="relative">
              <p className="eyebrow-figma text-gold">We’re Here to Help</p>
              <h2 id="help-title" className="mt-3 font-display text-4xl text-white sm:text-5xl">
                {contactPage.helpTitle}
              </h2>
              <p className="mt-4 text-mist">{contactPage.topicsIntro}</p>
              <ul className="mt-6 space-y-3">
                {contactPage.topics.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-[17px] text-cream">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-gold text-gold"
                    >
                      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              {settings.supportEmail && (
                <div className="mt-10 border-t border-cream/20 pt-6">
                  <p className="eyebrow-figma text-gold">Email</p>
                  <a
                    className="mt-2 inline-block text-lg break-all text-white underline decoration-gold underline-offset-4 hover:text-gold"
                    href={`mailto:${settings.supportEmail}`}
                  >
                    {settings.supportEmail}
                  </a>
                </div>
              )}
              <div className="mt-10 border-t border-cream/20 pt-6">
                <p className="font-display text-2xl text-white">{contactPage.closingTitle}</p>
                <p className="mt-1 font-display text-xl text-gold italic">{contactPage.closing}</p>
              </div>
            </div>
          </aside>

          <div className="px-6 py-10 sm:px-10 sm:py-12">
            <h2 id="contact-form-title" className="font-display text-4xl text-ink sm:text-5xl">
              {contactPage.formTitle}
            </h2>
            <p className="mt-3 text-ink/80">{contactPage.formIntro}</p>
            <div className="mt-8">
              {settings.flags.contactFormEnabled ? <ContactForm /> : <Notice>{contactPage.notYetOpen}</Notice>}
            </div>
          </div>
        </div>

        <section aria-labelledby="other-ways-title" className="mt-16 sm:mt-20">
          <Eyebrow className="text-center">Get Involved</Eyebrow>
          <h2 id="other-ways-title" className="mt-3 text-center text-4xl text-ink sm:text-5xl">
            {contactPage.otherWaysTitle}
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {contactPage.otherWays.map((w) => (
              <li key={w.href}>
                <Link
                  href={w.href}
                  className="group flex h-full flex-col rounded-[18px] border-t-4 border-gold bg-white p-7 shadow-[3px_13px_60px_-34px_#08132c73] ring-1 ring-ink/5 transition-shadow hover:shadow-[3px_13px_60px_-24px_#08132c73]"
                >
                  <span className="font-display text-3xl text-ink">{w.title}</span>
                  <span className="mt-2 text-body">{w.text}</span>
                  <span className="mt-6 font-semibold text-violet group-hover:underline group-hover:underline-offset-4">
                    Continue <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
