import Link from "next/link";
import { Icon } from "./icons";

/** Heading above the sign-in form (Payload `admin.components.beforeLogin`). */
export function LoginIntro() {
  return (
    <div className="ck-login-intro">
      <h1>Welcome back</h1>
      <p>Sign in to look after the memorial site.</p>
    </div>
  );
}

/** What happens next, and a way back to the public site (Payload `admin.components.afterLogin`). */
export function LoginFooter() {
  return (
    <div className="ck-login-foot">
      <div className="ck-login-note">
        <span className="ck-chip">
          <Icon name="shield" size={18} />
        </span>
        <p>
          <strong>Staff accounts only.</strong> After your password, you’ll confirm it’s you with a 6-digit code from
          your authenticator app.
        </p>
      </div>
      <Link href="/" className="ck-auth-link">
        <Icon name="arrow" size={14} className="ck-flip" />
        Back to the memorial site
      </Link>
    </div>
  );
}
