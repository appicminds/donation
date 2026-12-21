import { Gutter } from "@payloadcms/ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { formatMoney } from "@/lib/money";
import { hasRole } from "../../roles";
import { loadDashboard, type DashboardData } from "./load";

/** Launch switches as staff read them, in the order they matter. */
const FLAG_LABELS: { key: keyof DashboardData["flags"]; label: string }[] = [
  { key: "paymentsEnabled", label: "Payments" },
  { key: "gbpEnabled", label: "GBP currency" },
  { key: "recurringEnabled", label: "Monthly honoring" },
  { key: "missionCopyApproved", label: "Purpose section" },
  { key: "impactSectionEnabled", label: "Impact section" },
  { key: "memorySubmissionsEnabled", label: "Memory submissions" },
  { key: "photoSubmissionsEnabled", label: "Photo submissions" },
  { key: "contactFormEnabled", label: "Contact form" },
];

/**
 * Admin home: what needs doing today, what is live, and shortcuts. Every
 * figure is read with the signed-in person's own access, so each role sees
 * only its own queues.
 */
export async function Dashboard({ initPageResult }: AdminViewServerProps) {
  // Payload already wraps the dashboard view in the admin frame (nav, header), so no template here.
  const { req } = initPageResult;
  if (!req.user) redirect("/admin/login");
  const data = await loadDashboard(req);
  const canEditContent = hasRole(req.user as never, "editor", "publisher");
  const isSuper = hasRole(req.user as never);
  const pending = data.attention.reduce((n, a) => n + a.count, 0);
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <Gutter className="ck-dash">
      <header className="ck-dash__hero">
        <p className="ck-dash__eyebrow">{today}</p>
        <h1 className="ck-dash__title">Welcome back{data.name ? `, ${data.name}` : ""}</h1>
        <p className="ck-dash__lede">
          {data.attention.length === 0
            ? "Here is how the memorial site stands today."
            : pending === 0
              ? "You are all caught up. Nothing is waiting for you."
              : `${pending} item${pending === 1 ? "" : "s"} waiting for you.`}
        </p>
      </header>

      {data.attention.length > 0 && (
        <section aria-labelledby="ck-attention">
          <h2 id="ck-attention" className="ck-dash__h2">
            Needs your attention
          </h2>
          <div className="ck-dash__grid">
            {data.attention.map((a) => (
              <Link key={a.key} href={a.href} className={`ck-card ck-card--link${a.count ? " ck-card--hot" : ""}`}>
                <span className="ck-card__value">{a.count}</span>
                <span className="ck-card__label">{a.label}</span>
                <span className="ck-card__hint">{a.count ? "Review now →" : a.done}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {data.drafts && (
        <section aria-labelledby="ck-content">
          <h2 id="ck-content" className="ck-dash__h2">
            Page content
          </h2>
          <div className="ck-card">
            {data.drafts.length === 0 ? (
              <p className="ck-card__hint">Every page is published. No unpublished changes.</p>
            ) : (
              <ul className="ck-list">
                {data.drafts.map((d) => (
                  <li key={d.href}>
                    <Link href={d.href}>{d.label}</Link>
                    <span className="ck-pill ck-pill--warn">Unpublished changes</span>
                  </li>
                ))}
              </ul>
            )}
            {canEditContent && (
              <p className="ck-card__hint">
                Pages open with Live Preview beside the form. Changes save as drafts until someone publishes.
              </p>
            )}
          </div>
        </section>
      )}

      {data.finance && (
        <section aria-labelledby="ck-finance">
          <h2 id="ck-finance" className="ck-dash__h2">
            Honored in {data.finance.monthLabel}
          </h2>
          <div className="ck-dash__grid">
            {data.finance.byCurrency.map((c) => (
              <div key={c.currency} className="ck-card">
                <span className="ck-card__value">{formatMoney({ amountMinor: c.netMinor, currency: c.currency })}</span>
                <span className="ck-card__label">
                  {c.currency}, less refunds · {c.count} payment{c.count === 1 ? "" : "s"}
                </span>
              </div>
            ))}
            <Link href="/admin/finance" className="ck-card ck-card--link">
              <span className="ck-card__label">Finance overview</span>
              <span className="ck-card__hint">Fees, settlements and accountant exports →</span>
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="ck-status">
        <h2 id="ck-status" className="ck-dash__h2">
          Site status
        </h2>
        <div className="ck-card">
          <ul className="ck-status">
            {FLAG_LABELS.map(({ key, label }) => (
              <li key={key}>
                <span>{label}</span>
                <span className={`ck-pill ${data.flags[key] ? "ck-pill--on" : "ck-pill--off"}`}>
                  {data.flags[key] ? "On" : "Off"}
                </span>
              </li>
            ))}
            <li>
              <span>Stripe</span>
              <span className={`ck-pill ${data.stripeMode === "live" ? "ck-pill--on" : "ck-pill--off"}`}>
                {data.stripeMode === "live" ? "Live keys" : data.stripeMode === "test" ? "Test keys" : "Not set up"}
              </span>
            </li>
          </ul>
          {isSuper && (
            <p className="ck-card__hint">
              Change these in <Link href="/admin/globals/site-settings">Site settings</Link>.
            </p>
          )}
        </div>
      </section>

      {data.activity && (
        <section aria-labelledby="ck-activity">
          <h2 id="ck-activity" className="ck-dash__h2">
            Recent activity
          </h2>
          <div className="ck-card">
            {data.activity.length === 0 ? (
              <p className="ck-card__hint">Nothing recorded yet.</p>
            ) : (
              <ul className="ck-list">
                {data.activity.map((a) => (
                  <li key={a.id}>
                    <span>
                      <strong>{a.who}</strong> {a.what}
                    </span>
                    <time dateTime={a.when} className="ck-card__hint">
                      {new Date(a.when).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "UTC",
                      })}{" "}
                      UTC
                    </time>
                  </li>
                ))}
              </ul>
            )}
            <p className="ck-card__hint">
              <Link href="/admin/collections/audit-logs">Full audit log →</Link>
            </p>
          </div>
        </section>
      )}

      <section aria-labelledby="ck-shortcuts">
        <h2 id="ck-shortcuts" className="ck-dash__h2">
          Shortcuts
        </h2>
        <div className="ck-shortcuts">
          {canEditContent && (
            <>
              <Link className="btn btn--style-primary btn--size-small" href="/admin/globals/homepage">
                Edit homepage
              </Link>
              <Link className="btn btn--style-secondary btn--size-small" href="/admin/globals/legacy-page">
                Edit Her Eternal Legacy page
              </Link>
            </>
          )}
          <a className="btn btn--style-secondary btn--size-small" href="/" target="_blank" rel="noopener">
            View the live site ↗
          </a>
        </div>
      </section>
    </Gutter>
  );
}
