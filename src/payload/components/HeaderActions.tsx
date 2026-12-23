import { Icon } from "./icons";

/** Top-bar shortcut to the public site, opened in a new tab so the admin stays put. */
export function ViewSiteAction() {
  return (
    <a href="/" target="_blank" rel="noopener" className="ck-topbar-btn">
      <Icon name="external" size={15} />
      <span>View site</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
