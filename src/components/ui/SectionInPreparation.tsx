import type { Metadata } from "next";
import { ButtonLink } from "./Button";
import { Notice } from "./Notice";
import { PageHero } from "./PageHero";

export type RelatedLink = { label: string; href: string };

/**
 * Metadata for a section that exists in the navigation but has no approved
 * content yet. Kept out of search results until the family publishes it.
 */
export function inPreparationMetadata(title: string, description: string): Metadata {
  return { title, description, robots: { index: false, follow: true } };
}

/**
 * Placeholder for a section the family is still preparing (navigation
 * revision, Phase 1). It states what the section will hold, in the client's
 * own words, and never invents biography, letters or fund details.
 */
export function SectionInPreparation({
  eyebrow,
  title,
  purpose,
  notice,
  related,
}: {
  eyebrow: string;
  title: string;
  /** One sentence on what this section is for. */
  purpose: string;
  notice: string;
  related: RelatedLink[];
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title}>
        <p>{purpose}</p>
      </PageHero>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Notice title="Being prepared with the family">{notice}</Notice>
        {related.length > 0 && (
          <nav aria-label="Related pages" className="mt-10 flex flex-wrap gap-4">
            {related.map((link, i) => (
              <ButtonLink key={link.href} href={link.href} variant="outline-dark" arrow={i === 0}>
                {link.label}
              </ButtonLink>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}
