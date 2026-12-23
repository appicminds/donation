import { BrandLogo } from "./BrandLogo";

/** The brand logo on the admin sign-in, forgot-password and reset screens. Links to the public home page. */
export function AdminLogo() {
  return (
    // A plain <a>: a full page load leaves the admin app (its own root layout) cleanly for the public site.
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/" aria-label="Comfort Kwaw Memorial Fund home" className="ck-brand">
      <BrandLogo height={48} />
    </a>
  );
}
