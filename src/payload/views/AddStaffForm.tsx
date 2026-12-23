"use client";

import { toast } from "@payloadcms/ui";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type FormEvent } from "react";

type RoleOption = { value: string; label: string };
type Check = { valid?: boolean; available?: boolean; reason?: string; suggestion?: string | null; local?: string };
type Done = { id: number | string; email: string; personalEmail: string; emailSent: boolean };

const ROLE_HELP: Record<string, string> = {
  super_admin: "Everything, including adding staff and roles.",
  mail: "Their own mailbox at /webmail.",
};

/** The Add staff member form: name, personal email, an auto-filled domain address and roles. No password. */
export function AddStaffForm({ domain, roles }: { domain: string; roles: RoleOption[] }) {
  const [name, setName] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [local, setLocal] = useState("");
  const [localEdited, setLocalEdited] = useState(false);
  const [picked, setPicked] = useState<string[]>(["mail"]);
  const [check, setCheck] = useState<Check | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);

  /** Asks the server for a free address for this name and/or whether `nextLocal` is free. */
  const lookup = (nextName: string, nextLocal: string, fillFromName: boolean) => {
    if (timer.current) clearTimeout(timer.current);
    if (!nextName.trim() && !nextLocal) {
      setCheck(null);
      return;
    }
    setChecking(true);
    timer.current = setTimeout(async () => {
      const mine = ++seq.current;
      const qs = new URLSearchParams();
      if (nextName.trim()) qs.set("name", nextName);
      if (nextLocal) qs.set("local", nextLocal);
      try {
        const res = await fetch(`/api/users/mail-address?${qs}`, { credentials: "include" });
        const data: Check = await res.json();
        if (mine !== seq.current) return;
        if (fillFromName && data.suggestion && data.suggestion !== nextLocal) {
          setLocal(data.suggestion);
          setCheck({ valid: true, available: true, suggestion: data.suggestion, local: data.suggestion });
        } else {
          setCheck(data);
        }
      } catch {
        if (mine === seq.current) setCheck(null);
      } finally {
        if (mine === seq.current) setChecking(false);
      }
    }, 300);
  };

  const onName = (v: string) => {
    setName(v);
    lookup(v, localEdited ? local : "", !localEdited);
  };

  const onLocal = (v: string) => {
    const clean = v.toLowerCase().replace(/[^a-z0-9._-]/g, "");
    setLocal(clean);
    setLocalEdited(true);
    lookup(name, clean, false);
  };

  const pickSuggestion = (s: string) => {
    setLocal(s);
    setLocalEdited(true);
    lookup(name, s, false);
  };

  const toggleRole = (value: string) =>
    setPicked((p) => (p.includes(value) ? p.filter((r) => r !== value) : [...p, value]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/users/invite", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, personalEmail, localPart: local, roles: picked }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.errors?.[0]?.message ?? "Could not create the account.");
        if (res.status === 409) lookup(name, local, false);
        return;
      }
      const result = data as Done;
      if (result.emailSent) toast.success(`${result.email} is ready and the invite was sent.`);
      else toast.warning(`${result.email} is ready, but the welcome email could not be sent.`);
      setDone(result);
    } catch {
      toast.error("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setName("");
    setPersonalEmail("");
    setLocal("");
    setLocalEdited(false);
    setPicked(["mail"]);
    setCheck(null);
    setDone(null);
  };

  if (done) {
    return (
      <div style={{ ...card, maxWidth: 640 }}>
        <h1 style={{ margin: "0 0 12px" }}>{done.emailSent ? "Invite sent" : "Account created"}</h1>
        <p style={{ margin: "0 0 8px" }}>
          <strong>{done.email}</strong> is ready.
        </p>
        {done.emailSent ? (
          <p style={muted}>
            A set-password link was emailed to <strong>{done.personalEmail}</strong>. It works for 7 days. After
            choosing a password, they can sign in to Webmail with {done.email}. A 2-step code is optional for Webmail
            and required for the admin panel.
          </p>
        ) : (
          <p style={{ color: "var(--theme-error-500)" }}>
            The welcome email could not be sent. Open the person and use <strong>Send set-password link</strong> once
            email is working.
          </p>
        )}
        <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
          <Link
            className="btn btn--style-primary btn--size-medium"
            style={{ margin: 0 }}
            href={`/admin/collections/users/${done.id}`}
          >
            Open {done.email}
          </Link>
          <button
            type="button"
            className="btn btn--style-secondary btn--size-medium"
            style={{ margin: 0 }}
            onClick={reset}
          >
            Add another person
          </button>
        </div>
      </div>
    );
  }

  const localOk = Boolean(local) && check?.local === local && check.available;
  const canSubmit =
    Boolean(name.trim() && personalEmail.trim() && local && picked.length) && !busy && !checking && localOk;

  return (
    <form onSubmit={submit} style={{ maxWidth: 640, paddingBottom: 48 }} noValidate>
      <header style={{ marginBottom: 24 }}>
        <p style={{ margin: "0 0 4px" }}>
          <Link href="/admin/collections/users">← Users</Link>
        </p>
        <h1 style={{ margin: 0 }}>Add staff member</h1>
        <p style={muted}>
          They get their own {domain} address for signing in and for webmail. You don&apos;t set a password: we email
          them a link to choose one.
        </p>
      </header>

      <div style={field}>
        <label htmlFor="staff-name" style={label}>
          Full name
        </label>
        <input
          id="staff-name"
          style={input}
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder="Ali Raza"
          autoComplete="off"
          required
          maxLength={120}
        />
      </div>

      <div style={field}>
        <label htmlFor="staff-personal" style={label}>
          Personal email
        </label>
        <input
          id="staff-personal"
          type="email"
          style={input}
          value={personalEmail}
          onChange={(e) => setPersonalEmail(e.target.value)}
          placeholder="ali.raza@gmail.com"
          autoComplete="off"
          required
        />
        <p style={hint}>The set-password link goes here. Later &ldquo;forgot password&rdquo; links go here too.</p>
      </div>

      <div style={field}>
        <label htmlFor="staff-local" style={label}>
          Domain email (they sign in with this)
        </label>
        <div style={{ display: "flex", alignItems: "stretch", maxWidth: "100%" }}>
          <input
            id="staff-local"
            style={{ ...input, borderTopRightRadius: 0, borderBottomRightRadius: 0, flex: "1 1 auto", minWidth: 0 }}
            value={local}
            onChange={(e) => onLocal(e.target.value)}
            placeholder="ali"
            autoComplete="off"
            required
            maxLength={64}
            aria-describedby="staff-local-status"
          />
          <span style={suffix}>@{domain}</span>
        </div>
        <p id="staff-local-status" style={hint} aria-live="polite">
          {!local ? (
            "Filled in from the first name. You can change it."
          ) : checking ? (
            "Checking…"
          ) : check?.local === local && check.available ? (
            <span style={{ color: "var(--theme-success-500)" }}>
              ✓ {local}@{domain} is available
            </span>
          ) : check?.local === local ? (
            <span style={{ color: "var(--theme-error-500)" }}>
              ✗ {check.reason ?? "Not available"}
              {check.suggestion && check.suggestion !== local && (
                <>
                  {" "}
                  Try{" "}
                  <button type="button" style={linkButton} onClick={() => pickSuggestion(check.suggestion!)}>
                    {check.suggestion}@{domain}
                  </button>
                </>
              )}
            </span>
          ) : null}
        </p>
      </div>

      <fieldset style={{ ...field, border: 0, padding: 0 }}>
        <legend style={label}>Roles</legend>
        <div style={{ display: "grid", gap: 8 }}>
          {roles.map((r) => (
            <label key={r.value} style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={picked.includes(r.value)}
                onChange={() => toggleRole(r.value)}
                style={{ marginTop: 3 }}
              />
              <span>
                {r.label}
                {ROLE_HELP[r.value] && (
                  <span style={{ ...hint, display: "block", margin: 0 }}>{ROLE_HELP[r.value]}</span>
                )}
              </span>
            </label>
          ))}
        </div>
        <p style={hint}>Give only the roles this person needs.</p>
      </fieldset>

      <button
        type="submit"
        className="btn btn--style-primary btn--size-medium"
        style={{ margin: 0 }}
        disabled={!canSubmit}
      >
        {busy ? "Creating…" : "Create and send invite"}
      </button>
    </form>
  );
}

const muted: CSSProperties = { color: "var(--theme-elevation-500)", margin: "8px 0 0", lineHeight: 1.5 };
const field: CSSProperties = { marginBottom: 24 };
const label: CSSProperties = { display: "block", fontWeight: 600, marginBottom: 8 };
const hint: CSSProperties = { color: "var(--theme-elevation-500)", fontSize: 13, margin: "6px 0 0", lineHeight: 1.45 };
const input: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  fontSize: 15,
  border: "1px solid var(--theme-elevation-150)",
  borderRadius: 4,
  background: "var(--theme-input-bg, var(--theme-elevation-0))",
  color: "var(--theme-elevation-800)",
};
const suffix: CSSProperties = {
  display: "flex",
  alignItems: "center",
  padding: "0 12px",
  border: "1px solid var(--theme-elevation-150)",
  borderLeft: 0,
  borderRadius: "0 4px 4px 0",
  background: "var(--theme-elevation-50)",
  color: "var(--theme-elevation-600)",
  whiteSpace: "nowrap",
  flex: "0 0 auto",
};
const card: CSSProperties = {
  border: "1px solid var(--theme-elevation-150)",
  borderRadius: 8,
  padding: 24,
  marginBottom: 48,
};
const linkButton: CSSProperties = {
  background: "none",
  border: 0,
  padding: 0,
  color: "var(--theme-elevation-800)",
  textDecoration: "underline",
  cursor: "pointer",
  font: "inherit",
};
