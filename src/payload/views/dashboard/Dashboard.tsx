import { Gutter } from "@payloadcms/ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { formatMoney } from "@/lib/money";
import { BarChart } from "../../components/BarChart";
import { Icon, type IconName } from "../../components/icons";
import { hasRole } from "../../roles";
import { loadDashboard, type ActivityRow, type DashboardData } from "./load";

/** Launch switches as staff read them, in the order they matter. */
const FLAG_LABELS: { key: keyof DashboardData["flags"]; label: string }[] = [
  { key: "paymentsEnabled", label: "Payments" },
  { key: "multiCurrencyEnabled", label: "Local currencies" },
  { key: "recurringEnabled", label: "Recurring giving" },
  { key: "missionCopyApproved", label: "Purpose section" },
  { key: "impactSectionEnabled", label: "Impact section" },
  { key: "memorySubmissionsEnabled", label: "Memory submissions" },
  { key: "photoSubmissionsEnabled", label: "Photo submissions" },
  { key: "contactFormEnabled", label: "Contact form" },
];

const QUEUE_ICONS: Record<string, IconName> = { memories: "message", photos: "image", contact: "mail" };

const UTC_DATE = { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" } as const;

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
  const firstName = data.name && !data.name.includes("@") ? data.name.split(/\s+/)[0] : "";
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <Gutter className="ck-dash">
      <header className="ck-head">
        <div>
          <p className="ck-head__eyebrow">{today}</p>
          <h1 className="ck-head__title">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
          <p className="ck-head__lede">
            {data.attention.length === 0
              ? "Here is how the memorial site stands today."
              : pending === 0
                ? "You are all caught up. Nothing is waiting for you."
                : `${pending} item${pending === 1 ? "" : "s"} waiting for you.`}
          </p>
        </div>
        <div className="ck-head__actions">
          <a className="ck-btn ck-btn--ghost" href="/" target="_blank" rel="noopener">
            <Icon name="external" size={16} />
            View the live site
          </a>
          {canEditContent && (
            <Link className="ck-btn ck-btn--primary" href="/admin/globals/homepage">
              <Icon name="pen" size={16} />
              Edit homepage
            </Link>
          )}
        </div>
      </header>

      {data.attention.length > 0 && (
        <section aria-labelledby="ck-attention">
          <h2 id="ck-attention" className="ck-visually-hidden">
            Needs your attention
          </h2>
          <div className="ck-stats">
            {data.attention.map((a) => (
              <Link key={a.key} href={a.href} className={`ck-stat${a.count ? " ck-stat--hot" : ""}`}>
                <span className="ck-stat__top">
                  <span className="ck-chip">
                    <Icon name={QUEUE_ICONS[a.key] ?? "file"} />
                  </span>
                  <span className="ck-stat__label">{a.label}</span>
                </span>
                <span className="ck-stat__value">{a.count}</span>
                <span className="ck-stat__foot">
                  {a.count ? (
                    <>
                      <span className="ck-dot ck-dot--warn" aria-hidden="true" />
                      Review now
                      <Icon name="arrow" size={14} className="ck-stat__arrow" />
                    </>
                  ) : (
                    <>
                      <Icon name="check" size={14} className="ck-ok" />
                      {a.done}
                    </>
                  )}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="ck-dash__layout">
        <div className="ck-dash__main">
          {data.finance && (
            <section aria-labelledby="ck-finance" className="ck-panel">
              <div className="ck-panel__head">
                <div>
                  <h2 id="ck-finance" className="ck-panel__title">
                    Honored in {data.finance.monthLabel}
                  </h2>
                  <p className="ck-panel__sub">Less refunds. Each currency is kept separate.</p>
                </div>
                <Link href="/admin/finance" className="ck-btn ck-btn--ghost ck-btn--sm">
                  Finance overview
                  <Icon name="arrow" size={14} />
                </Link>
              </div>
              <div className="ck-metrics">
                {data.finance.byCurrency.map((c) => {
                  const fmt = (minor: number) => formatMoney({ amountMinor: minor, currency: c.currency });
                  return (
                    <div key={c.currency} className="ck-metric">
                      <span className="ck-metric__label">
                        <span className="ck-badge">{c.currency}</span>
                        {c.count} payment{c.count === 1 ? "" : "s"}
                      </span>
                      <span className="ck-metric__value">{fmt(c.netMinor)}</span>
                      <BarChart buckets={c.days} format={fmt} label={`${c.currency} honored per day`} height={72} />
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {data.pages && (
            <section aria-labelledby="ck-content" className="ck-panel">
              <div className="ck-panel__head">
                <div>
                  <h2 id="ck-content" className="ck-panel__title">
                    Page content
                  </h2>
                  <p className="ck-panel__sub">
                    {data.pages.some((p) => p.draft)
                      ? "Some pages have changes that are not live yet."
                      : "Every page is published. No unpublished changes."}
                  </p>
                </div>
              </div>
              <ul className="ck-rows">
                {data.pages.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="ck-row">
                      <span className="ck-chip ck-chip--muted">
                        <Icon name="file" />
                      </span>
                      <span className="ck-row__main">
                        <span className="ck-row__title">{p.label}</span>
                        {p.updatedAt && (
                          <span className="ck-row__meta">
                            Last saved {new Date(p.updatedAt).toLocaleDateString("en-GB", UTC_DATE)}
                          </span>
                        )}
                      </span>
                      <span className={`ck-pill ${p.draft ? "ck-pill--warn" : "ck-pill--on"}`}>
                        {p.draft ? "Unpublished changes" : "Published"}
                      </span>
                      <Icon name="arrow" size={16} className="ck-row__go" />
                    </Link>
                  </li>
                ))}
              </ul>
              {canEditContent && (
                <p className="ck-panel__note">
                  Pages open with Live Preview beside the form. Changes save as drafts until someone publishes.
                </p>
              )}
            </section>
          )}

          {data.activity && (
            <section aria-labelledby="ck-activity" className="ck-panel">
              <div className="ck-panel__head">
                <h2 id="ck-activity" className="ck-panel__title">
                  Recent activity
                </h2>
                <Link href="/admin/collections/audit-logs" className="ck-btn ck-btn--ghost ck-btn--sm">
                  Full audit log
                  <Icon name="arrow" size={14} />
                </Link>
              </div>
              {data.activity.length === 0 ? (
                <p className="ck-empty">Nothing recorded yet.</p>
              ) : (
                <ActivityFeed rows={data.activity} />
              )}
            </section>
          )}
        </div>

        <aside className="ck-dash__side">
          <SiteStatus data={data} isSuper={isSuper} />

          <section aria-labelledby="ck-shortcuts" className="ck-panel">
            <h2 id="ck-shortcuts" className="ck-panel__title">
              Shortcuts
            </h2>
            <ul className="ck-rows ck-rows--compact">
              {canEditContent && (
                <>
                  <Shortcut href="/admin/globals/homepage" icon="pen" label="Edit homepage" />
                  <Shortcut href="/admin/globals/legacy-page" icon="heart" label="Edit Her Eternal Legacy page" />
                </>
              )}
              {data.finance && <Shortcut href="/admin/finance" icon="chart" label="Finance overview" />}
              {isSuper && <Shortcut href="/admin/globals/site-settings" icon="settings" label="Site settings" />}
              <Shortcut href="/" icon="globe" label="View the live site" external />
            </ul>
          </section>
        </aside>
      </div>
    </Gutter>
  );
}

function SiteStatus({ data, isSuper }: { data: DashboardData; isSuper: boolean }) {
  const live = FLAG_LABELS.filter(({ key }) => data.flags[key]).length;
  const stripe = data.stripeMode === "live" ? "Live keys" : data.stripeMode === "test" ? "Test keys" : "Not set up";
  return (
    <section aria-labelledby="ck-status" className="ck-panel">
      <div className="ck-panel__head">
        <h2 id="ck-status" className="ck-panel__title">
          Site status
        </h2>
        <span className="ck-panel__count">
          {live} of {FLAG_LABELS.length} on
        </span>
      </div>
      <div className="ck-progress" aria-hidden="true">
        <span style={{ width: `${(live / FLAG_LABELS.length) * 100}%` }} />
      </div>
      <ul className="ck-status">
        {FLAG_LABELS.map(({ key, label }) => (
          <li key={key}>
            <span className={`ck-dot ${data.flags[key] ? "ck-dot--on" : "ck-dot--off"}`} aria-hidden="true" />
            <span className="ck-status__label">{label}</span>
            <span className={`ck-status__value${data.flags[key] ? " is-on" : ""}`}>
              {data.flags[key] ? "On" : "Off"}
            </span>
          </li>
        ))}
        <li>
          <span
            className={`ck-dot ${data.stripeMode === "live" ? "ck-dot--on" : data.stripeMode === "test" ? "ck-dot--warn" : "ck-dot--off"}`}
            aria-hidden="true"
          />
          <span className="ck-status__label">Stripe</span>
          <span className={`ck-status__value${data.stripeMode === "live" ? " is-on" : ""}`}>{stripe}</span>
        </li>
      </ul>
      {isSuper && (
        <p className="ck-panel__note">
          Change these in <Link href="/admin/globals/site-settings">Site settings</Link>.
        </p>
      )}
    </section>
  );
}

function Shortcut({
  href,
  icon,
  label,
  external,
}: {
  href: string;
  icon: IconName;
  label: string;
  external?: boolean;
}) {
  const inner = (
    <>
      <span className="ck-chip ck-chip--muted">
        <Icon name={icon} />
      </span>
      <span className="ck-row__title">{label}</span>
      <Icon name={external ? "external" : "arrow"} size={16} className="ck-row__go" />
    </>
  );
  return (
    <li>
      {external ? (
        <a href={href} target="_blank" rel="noopener" className="ck-row">
          {inner}
        </a>
      ) : (
        <Link href={href} className="ck-row">
          {inner}
        </Link>
      )}
    </li>
  );
}

/** Activity grouped under Today, Yesterday and earlier dates (UTC), newest first. */
function ActivityFeed({ rows }: { rows: ActivityRow[] }) {
  const now = new Date();
  const dayOf = (iso: string) => iso.slice(0, 10);
  const todayKey = now.toISOString().slice(0, 10);
  const yesterdayKey = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);
  const groups = new Map<string, ActivityRow[]>();
  for (const r of rows) groups.set(dayOf(r.when), [...(groups.get(dayOf(r.when)) ?? []), r]);

  return (
    <div className="ck-feed">
      {[...groups].map(([day, items]) => (
        <div key={day} className="ck-feed__group">
          <h3 className="ck-feed__day">
            {day === todayKey
              ? "Today"
              : day === yesterdayKey
                ? "Yesterday"
                : new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", UTC_DATE)}
          </h3>
          <ul>
            {items.map((a) => (
              <li key={a.id} className="ck-feed__item">
                <span className="ck-avatar" aria-hidden="true">
                  {initials(a.who)}
                </span>
                <span className="ck-feed__text">
                  <strong>{a.who}</strong> {a.verb}
                  {a.target && <span className="ck-feed__target"> {a.target}</span>}
                </span>
                <time dateTime={a.when} className="ck-feed__time">
                  {relativeTime(a.when, now)}
                </time>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function initials(who: string): string {
  const base = who.includes("@") ? who.split("@")[0] : who;
  const parts = base.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function relativeTime(iso: string, now: Date): string {
  const mins = Math.round((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 24 * 60) return `${Math.round(mins / 60)} h ago`;
  return `${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`;
}
