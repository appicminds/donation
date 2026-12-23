"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { isMailOnly } from "@/payload/roles";

/** Where the 2-step code screen sends people back to (it only accepts admin paths). */
const VERIFY = "/admin/verify-totp?back=%2Fadmin%2Fwebmail";
/** Everyone but Mail-only staff must set up 2-step before Webmail opens. */
const SETUP = "/admin/setup-totp?back=%2Fadmin%2Fwebmail";

export function LoginForm({ domain }: { domain: string | null }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    // "ali" is enough: complete it with the mail domain.
    const address = email.includes("@") || !domain ? email.trim() : `${email.trim()}@${domain}`;
    try {
      const res = await fetch("/api/users/login", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: address, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.user) {
        setError(data?.errors?.[0]?.message ?? "The email or password is incorrect.");
        setBusy(false);
        return;
      }
      // A full page load, so the new session cookie is used everywhere.
      window.location.assign(data.user.hasTotp ? VERIFY : isMailOnly(data.user.roles) ? "/webmail/inbox" : SETUP);
    } catch {
      setError("Could not reach the server. Try again.");
      setBusy(false);
    }
  };

  const field =
    "mt-1 w-full rounded-lg border border-[#16164f]/20 px-3 py-2.5 text-[15px] outline-none focus:border-violet focus:ring-2 focus:ring-violet/20";

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="wm-email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="wm-email"
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={domain ? `name@${domain}` : "name@example.org"}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="wm-password" className="block text-sm font-medium">
          Password
        </label>
        <input
          id="wm-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={field}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-royal px-6 py-3 text-sm font-semibold text-cream hover:bg-[#1b1b66] disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm">
        <Link prefetch={false} href="/admin/forgot" className="text-violet underline-offset-2 hover:underline">
          Forgot password?
        </Link>
      </p>
      <p className="text-center text-xs text-heading/60">The reset link is sent to your personal email.</p>
    </form>
  );
}
