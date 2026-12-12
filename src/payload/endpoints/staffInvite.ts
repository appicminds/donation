import crypto from "node:crypto";
import type { Endpoint, PayloadRequest } from "payload";
import { totpAccess } from "payload-totp";
import { INVITE_LINK_TTL_MS, INVITE_SUBJECT, inviteEmail } from "@/lib/email/staffEmails";
import {
  isReservedLocalPart,
  isValidEmail,
  isValidLocalPart,
  localPartCandidates,
  mailDomain,
} from "@/lib/mail/address";
import { isSuperAdmin, ROLES, type Role } from "../roles";

/** Super admin with a TOTP-verified session (custom endpoints are not wrapped by the plugin). */
export async function isVerifiedSuperAdmin(req: PayloadRequest): Promise<boolean> {
  if (!req.user) return false;
  const allowed = await totpAccess(({ req: r }) => isSuperAdmin(r.user))({ req } as never);
  return allowed === true;
}

const forbidden = () =>
  Response.json({ errors: [{ message: "You are not allowed to perform this action." }] }, { status: 403 });
const bad = (message: string, status = 400) => Response.json({ errors: [{ message }] }, { status });

/** The site's own sending address (e.g. hello@) is kept free so it never becomes a personal mailbox by accident. */
function reservedExtras(): string[] {
  const from = process.env.EMAIL_FROM_ADDRESS?.trim().toLowerCase() ?? "";
  const domain = mailDomain();
  const [local, host] = from.split("@");
  return local && host === domain ? [local] : [];
}

/** Whether `local@MAIL_DOMAIN` is free: no login and no mailbox uses it. */
async function isTaken(req: PayloadRequest, local: string, domain: string): Promise<boolean> {
  const { totalDocs } = await req.payload.count({
    collection: "users",
    overrideAccess: true,
    req,
    where: { or: [{ email: { equals: `${local}@${domain}` } }, { "mailbox.localPart": { equals: local } }] },
  });
  return totalDocs > 0;
}

type Check = { valid: boolean; available: boolean; reason?: string };

async function checkLocal(req: PayloadRequest, local: string, domain: string): Promise<Check> {
  if (!isValidLocalPart(local)) {
    return { valid: false, available: false, reason: "Use lowercase letters, numbers, dots or dashes." };
  }
  if (isReservedLocalPart(local, reservedExtras())) {
    return { valid: true, available: false, reason: "This address is reserved for the website." };
  }
  if (await isTaken(req, local, domain)) return { valid: true, available: false, reason: "Already in use." };
  return { valid: true, available: true };
}

async function firstFree(req: PayloadRequest, name: string, domain: string): Promise<string | null> {
  for (const c of localPartCandidates(name)) {
    if ((await checkLocal(req, c, domain)).available) return c;
  }
  return null;
}

async function readJson(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    const body = await req.json?.();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Issues a set-password link valid for 7 days and emails it to the personal address. */
async function sendInvite(
  req: PayloadRequest,
  user: { id: number | string; email: string; name?: string | null; personalEmail: string; roles?: string[] | null },
): Promise<boolean> {
  const token = await req.payload.forgotPassword({
    collection: "users",
    data: { email: user.email },
    disableEmail: true,
    expiration: INVITE_LINK_TTL_MS,
    req,
  });
  if (!token) return false;
  try {
    await req.payload.sendEmail({
      to: user.personalEmail,
      subject: INVITE_SUBJECT,
      ...inviteEmail({ name: user.name, loginEmail: user.email, token, roles: user.roles ?? [] }),
    });
    return true;
  } catch (error) {
    req.payload.logger.error({ err: error, msg: "Staff invite email could not be sent" });
    return false;
  }
}

async function audit(req: PayloadRequest, action: string, userId: number | string, summary: string) {
  await req.payload.create({
    collection: "audit-logs",
    overrideAccess: true,
    req,
    data: {
      actor: req.user!.id,
      actorLabel: String((req.user as { email?: string }).email ?? req.user!.id),
      action,
      entity: "users",
      entityId: String(userId),
      summary,
    },
  });
}

/** GET /api/users/mail-address?name=Ali%20Raza&local=ali — suggestion and availability for the Add staff form. */
export const mailAddressCheck: Endpoint = {
  path: "/mail-address",
  method: "get",
  handler: async (req) => {
    if (!(await isVerifiedSuperAdmin(req))) return forbidden();
    const domain = mailDomain();
    if (!domain) return bad("MAIL_DOMAIN is not set on the server.", 503);
    const url = new URL(req.url ?? "http://localhost");
    const name = (url.searchParams.get("name") ?? "").slice(0, 120);
    const local = (url.searchParams.get("local") ?? "").trim().toLowerCase().slice(0, 64);
    const suggestion = name ? await firstFree(req, name, domain) : null;
    const check = local ? await checkLocal(req, local, domain) : null;
    return Response.json({ domain, suggestion, local, ...(check ?? {}) }, { headers: { "cache-control": "no-store" } });
  },
};

/** POST /api/users/invite { name, personalEmail, localPart, roles[] } — creates the account without a password. */
export const inviteStaff: Endpoint = {
  path: "/invite",
  method: "post",
  handler: async (req) => {
    if (!(await isVerifiedSuperAdmin(req))) return forbidden();
    const domain = mailDomain();
    if (!domain) return bad("MAIL_DOMAIN is not set on the server, so staff addresses cannot be created yet.", 503);

    const body = await readJson(req);
    const name = String(body.name ?? "")
      .trim()
      .slice(0, 120);
    const personalEmail = String(body.personalEmail ?? "")
      .trim()
      .toLowerCase();
    const localPart = String(body.localPart ?? "")
      .trim()
      .toLowerCase();
    const roles = (Array.isArray(body.roles) ? body.roles : []).filter(
      (r): r is Role => typeof r === "string" && r in ROLES,
    );

    if (!name) return bad("Enter the person's name.");
    if (!isValidEmail(personalEmail)) return bad("Enter a valid personal email address.");
    if (personalEmail.endsWith(`@${domain}`)) {
      return bad(`The personal email must be outside ${domain}, so the person can receive the link before signing in.`);
    }
    if (!roles.length) return bad("Choose at least one role.");
    const check = await checkLocal(req, localPart, domain);
    if (!check.available) return bad(`${localPart}@${domain}: ${check.reason ?? "not available"}`, 409);

    const email = `${localPart}@${domain}`;
    const user = await req.payload.create({
      collection: "users",
      overrideAccess: true,
      req,
      data: {
        email,
        // Nobody ever sees this password. The person chooses their own through the emailed link.
        password: crypto.randomBytes(32).toString("base64url"),
        name,
        personalEmail,
        roles,
        mailbox: { localPart, displayName: name },
      },
    });

    const emailSent = await sendInvite(req, { id: user.id, email, name, personalEmail, roles });
    await audit(
      req,
      "invite",
      user.id,
      `Invited ${email} (link sent to personal email: ${emailSent ? "yes" : "failed"})`,
    );
    return Response.json({ id: user.id, email, personalEmail, emailSent }, { status: 201 });
  },
};

/** POST /api/users/:id/resend-invite — a fresh 7-day set-password link to the personal email. */
export const resendInvite: Endpoint = {
  path: "/:id/resend-invite",
  method: "post",
  handler: async (req) => {
    if (!(await isVerifiedSuperAdmin(req))) return forbidden();
    const id = String(req.routeParams?.id ?? "");
    const user = await req.payload
      .findByID({ collection: "users", id, depth: 0, overrideAccess: true, req })
      .catch(() => null);
    if (!user) return bad("User not found.", 404);
    const personalEmail = (user as { personalEmail?: string | null }).personalEmail;
    if (!personalEmail) return bad("Add a personal email to this person first, then save.");
    const emailSent = await sendInvite(req, {
      id: user.id,
      email: user.email,
      name: user.name,
      personalEmail,
      roles: user.roles,
    });
    await audit(req, "invite", user.id, `Resent set-password link for ${user.email}: ${emailSent ? "sent" : "failed"}`);
    if (!emailSent) return bad("The email could not be sent. Check the email settings and try again.", 502);
    return Response.json({ ok: true, personalEmail });
  },
};

export const staffInviteEndpoints = [mailAddressCheck, inviteStaff, resendInvite];
