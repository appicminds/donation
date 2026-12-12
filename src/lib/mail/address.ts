/** Pure helpers for webmail addresses, subjects, snippets and search. No I/O. */

export type Address = { name?: string; email: string };

const LOCAL_PART = /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?$/;
const EMAIL = /^[^\s@<>(),;:"[\]]+@[^\s@<>(),;:"[\]]+\.[^\s@<>(),;:"[\]]+$/;

export const isValidLocalPart = (v: string) => LOCAL_PART.test(v) && !v.includes("..");
export const isValidEmail = (v: string) => EMAIL.test(v) && v.length <= 254;

/** The domain staff addresses live on (e.g. comfortkwawmemorialfund.org). */
export function mailDomain(): string | null {
  const d = process.env.MAIL_DOMAIN?.trim().toLowerCase();
  return d ? d : null;
}
export const mailDomainLabel = () => mailDomain() ?? "your-domain.org";

/** Parses `Name <a@b.c>`, `"Last, First" <a@b.c>` or a bare address. Returns null when invalid. */
export function parseAddress(raw: string): Address | null {
  const s = raw.trim();
  if (!s) return null;
  const m = s.match(/^(.*?)<([^<>]+)>\s*$/);
  const email = (m ? m[2] : s).trim().toLowerCase();
  if (!isValidEmail(email)) return null;
  const name = m
    ? m[1]
        .trim()
        .replace(/^"(.*)"$/, "$1")
        .trim()
    : "";
  return name ? { name, email } : { email };
}

/** Splits a comma/semicolon separated list, respecting quoted names. Invalid entries are returned separately. */
export function parseAddressList(raw: string | string[] | null | undefined): { valid: Address[]; invalid: string[] } {
  const parts: string[] = [];
  for (const chunk of Array.isArray(raw) ? raw : [raw ?? ""]) {
    let cur = "";
    let quoted = false;
    for (const ch of chunk) {
      if (ch === '"') quoted = !quoted;
      if ((ch === "," || ch === ";") && !quoted) {
        parts.push(cur);
        cur = "";
      } else cur += ch;
    }
    parts.push(cur);
  }
  const valid: Address[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();
  for (const p of parts.map((x) => x.trim()).filter(Boolean)) {
    const a = parseAddress(p);
    if (!a) invalid.push(p);
    else if (!seen.has(a.email)) {
      seen.add(a.email);
      valid.push(a);
    }
  }
  return { valid, invalid };
}

/** `Name <email>` for headers; quotes names containing specials. */
export function formatAddress(a: Address): string {
  if (!a.name) return a.email;
  const name = a.name.replace(/[\r\n"<>]/g, "").trim();
  return /[,;:@()[\]\\.]/.test(name) ? `"${name}" <${a.email}>` : `${name} <${a.email}>`;
}

export const displayName = (a: Address) => a.name || a.email.split("@")[0];

/** Local part of an address on our domain, or null for outside addresses. */
export function localPartOf(email: string, domain = mailDomain()): string | null {
  if (!domain) return null;
  const [local, host] = email.trim().toLowerCase().split("@");
  return host === domain && local ? local.split("+")[0] : null;
}

/** "Re: Fwd: RE:  Hello" → "hello". Used to group replies into threads. */
export function normalizeSubject(subject: string | null | undefined): string {
  let s = (subject ?? "").trim();
  for (;;) {
    const next = s.replace(/^\s*(re|fw|fwd|aw|sv|antw)\s*(\[\d+\])?\s*:\s*/i, "");
    if (next === s) break;
    s = next;
  }
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

export function replySubject(subject: string | null | undefined, kind: "reply" | "forward"): string {
  const s = (subject ?? "").trim();
  if (kind === "reply") return /^re:/i.test(s) ? s : `Re: ${s}`;
  return /^(fwd?|fw):/i.test(s) ? s : `Fwd: ${s}`;
}

/** Plain-text preview, like Gmail's grey line after the subject. */
export function snippetOf(text: string | null | undefined, max = 160): string {
  const s = (text ?? "")
    .split("\n")
    .filter((l) => !/^>/.test(l.trim()))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/** Very small HTML → text fallback for snippets and the text part of replies. */
export function htmlToText(html: string | null | undefined): string {
  return (html ?? "")
    .replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Message-ID values as a list, from `<a@b> <c@d>` style headers. */
export function messageIds(header: string | null | undefined): string[] {
  return (header ?? "").match(/<[^<>\s]+>/g) ?? [];
}

export type SearchQuery = {
  text: string[];
  from?: string;
  to?: string;
  subject?: string;
  hasAttachment?: boolean;
  unread?: boolean;
  starred?: boolean;
  before?: Date;
  after?: Date;
};

/** Gmail-style operators: from: to: subject: has:attachment is:unread is:starred before: after: */
export function parseSearch(q: string): SearchQuery {
  const out: SearchQuery = { text: [] };
  const tokens = q.match(/(\w+:"[^"]*"|\w+:\S+|"[^"]*"|\S+)/g) ?? [];
  for (const t of tokens) {
    const m = t.match(/^(\w+):(.*)$/);
    const val = (m?.[2] ?? t).replace(/^"(.*)"$/, "$1").trim();
    switch (m?.[1].toLowerCase()) {
      case "from":
        out.from = val.toLowerCase();
        break;
      case "to":
        out.to = val.toLowerCase();
        break;
      case "subject":
        out.subject = val;
        break;
      case "has":
        if (/^attachments?$/i.test(val)) out.hasAttachment = true;
        break;
      case "is":
        if (/^unread$/i.test(val)) out.unread = true;
        if (/^starred$/i.test(val)) out.starred = true;
        break;
      case "before":
      case "after": {
        const d = new Date(val);
        if (!Number.isNaN(d.getTime())) out[m![1].toLowerCase() as "before" | "after"] = d;
        break;
      }
      default:
        if (val) out.text.push(val);
    }
  }
  return out;
}

/** Addresses that must never become a staff mailbox. */
const RESERVED_LOCAL_PARTS = new Set([
  "abuse",
  "admin",
  "administrator",
  "hostmaster",
  "mailer-daemon",
  "no-reply",
  "noreply",
  "postmaster",
  "root",
  "security",
  "webmaster",
]);

export function isReservedLocalPart(local: string, extra: string[] = []): boolean {
  return RESERVED_LOCAL_PARTS.has(local) || extra.includes(local);
}

/** "Ãma  Kwaw-Mensah" → ["ama", "kwaw-mensah"]: lowercase, accents removed, only address-safe characters. */
function nameTokens(name: string): string[] {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, ""))
    .filter(Boolean);
}

/**
 * Mailbox addresses to offer for a person's name, best first:
 * "Ali Raza" → ["ali", "ali.raza", "ali.raza2", "ali.raza3", …].
 */
export function localPartCandidates(name: string, extraCount = 8): string[] {
  const tokens = nameTokens(name);
  if (!tokens.length) return [];
  const first = tokens[0].slice(0, 32);
  const full = tokens.join(".").slice(0, 60);
  const list = [first];
  if (full !== first) list.push(full);
  for (let n = 2; n < 2 + extraCount; n++) list.push(`${full}${n}`);
  return list.filter((c, i) => isValidLocalPart(c) && list.indexOf(c) === i);
}
