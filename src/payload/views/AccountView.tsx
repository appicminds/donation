import type { AdminViewServerProps, ServerProps } from "payload";
import { AccountView as PayloadAccountView } from "@payloadcms/next/views";
import { AccountForm } from "./AccountForm";
import { staffIdentity } from "../components/nav/identity";

/**
 * Settings page (Payload's account view). After Dovetail, Wix and Hotjar on
 * Mobbin: a page title, a profile summary, then the form in sections (Sign-in,
 * Profile, Access, Webmail, 2-step verification, Preferences). The form itself
 * is Payload's own, so saving, password changes and permissions are unchanged.
 */
export function AccountView(props: ServerProps & { doc?: unknown }) {
  // `views.account` replaces the whole page, so the first call renders Payload's own
  // account page; that page then calls this component again in place of its form
  // (now with the document, inside its form context), where the summary is added.
  if (!props.doc) return <PayloadAccountView {...(props as unknown as AdminViewServerProps)} />;
  const { user } = props;
  const me = staffIdentity(user);
  const since = (user as { createdAt?: string } | undefined)?.createdAt;
  return (
    <>
      <div className="ck-account gutter gutter--left gutter--right">
        <div className="ck-account__intro">
          <h1 className="ck-account__title">Settings</h1>
          <p className="ck-account__lede">Your profile, how you sign in, and how the admin looks for you.</p>
        </div>
        {me && (
          <div className="ck-account__card">
            <span className="ck-avatar ck-avatar--xl" aria-hidden="true">
              {me.initials}
            </span>
            <div className="ck-account__who">
              <p className="ck-account__name">{me.name}</p>
              <p className="ck-account__email">{me.email}</p>
            </div>
            <dl className="ck-account__facts">
              <div>
                <dt>Role</dt>
                <dd>{me.role}</dd>
              </div>
              {since && (
                <div>
                  <dt>Member since</dt>
                  <dd>{new Date(since).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
      <AccountForm />
    </>
  );
}
