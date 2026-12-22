import Link from "next/link";
import Image from "next/image";
import { home, legacyPage } from "@/content/copy";
import { portrait } from "@/content/site";
import { Icon } from "./icons";
import { OtpLabels } from "./OtpLabels";

/**
 * Brand panel and help links for the sign-in, password and two-step screens.
 *
 * Rendered once in the admin layout and hidden by default; custom.scss shows
 * it only while one of Payload's minimal (signed-out) templates is on the
 * page. This is the only way to give payload-totp's screens real content,
 * since the plugin renders its own views.
 */
export function AuthChrome() {
  return (
    <>
      <aside className="ck-auth-panel" aria-hidden="true">
        {/* Same image as the public homepage: it changes with src/content/site.ts (PRD Gate A). */}
        <Image src={portrait.src} alt="" fill sizes="46vw" className="ck-auth-panel__img" />
        <div className="ck-auth-panel__shade" />
        <div className="ck-auth-panel__top">
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size SVG */}
          <img src="/images/figma/logo-icon.svg" alt="" width={28} height={28} className="ck-auth-panel__mark" />
          <span>
            Comfort Kwaw <em>Memorial Fund</em>
          </span>
        </div>
        <div className="ck-auth-panel__body">
          <p className="ck-auth-panel__eyebrow">{legacyPage.title}</p>
          <p className="ck-auth-panel__title">
            {/* One sentence per line: "Forever Comfort." / "Forever Loved." */}
            {home.finalCta.title.split(/(?<=\.)\s+/).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <p className="ck-auth-panel__text">{legacyPage.opening}</p>
          <ul className="ck-auth-panel__facts">
            <li>
              <Icon name="shield" size={14} /> Two-step verification
            </li>
            <li>
              <Icon name="activity" size={14} /> Every change audit-logged
            </li>
            <li>
              <Icon name="file" size={14} /> Drafts before anything goes live
            </li>
          </ul>
        </div>
      </aside>

      {/* Shown only on the two-step screens, where the session is half signed in. */}
      <nav className="ck-auth-otp-help" aria-label="Two-step verification help">
        <Link href="/admin/logout" className="ck-auth-link">
          <Icon name="arrow" size={14} className="ck-flip" />
          Sign in with a different account
        </Link>
        <p>Can’t get a code? Ask a super administrator for help.</p>
      </nav>
      <OtpLabels />
    </>
  );
}
