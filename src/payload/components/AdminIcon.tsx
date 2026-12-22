/** The site's flower icon (Figma header logo) in the admin's top bar (replaces Payload's icon). */
export function AdminIcon() {
  // eslint-disable-next-line @next/next/no-img-element -- a fixed-size SVG; no optimisation needed
  return <img src="/images/figma/logo-icon.svg" alt="" width={28} height={28} className="ckmf-icon" />;
}
