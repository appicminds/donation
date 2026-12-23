import { APIError, type CollectionConfig } from "payload";
import { auditCollectionChange, auditCollectionDelete, auditLogin } from "../audit";
import { RESET_SUBJECT } from "@/lib/email/staffReroute";
import { resetEmailHtml } from "@/lib/email/staffEmails";
import { isValidLocalPart, localPartOf, mailDomainLabel } from "@/lib/mail/address";
import { staffInviteEndpoints } from "../endpoints/staffInvite";
import { isStaff, isSuperAdmin, ROLE_OPTIONS } from "../roles";

const isProd = process.env.NODE_ENV === "production";

/**
 * Admin accounts (PRD §4). Login lockout, short sessions, strict cookies.
 * TOTP is enforced for every account by the payload-totp plugin.
 */
export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "name", "personalEmail", "roles"],
    group: "Administration",
    description: "Use Create New to add a staff member: they get a domain email address and a set-password link.",
  },
  endpoints: staffInviteEndpoints,
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 2 * 60 * 60,
    cookies: { sameSite: "Strict", secure: isProd },
    forgotPassword: {
      // The fixed subject lets the email adapter send it to the person's personal address.
      generateEmailSubject: () => RESET_SUBJECT,
      generateEmailHTML: (args) => resetEmailHtml(args?.token ?? "", (args?.user as { email?: string })?.email),
    },
  },
  access: {
    admin: ({ req }) => isStaff(req.user),
    read: ({ req }) => (isSuperAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: ({ req }) => isSuperAdmin(req.user),
    update: ({ req }) => (isSuperAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  fields: [
    {
      // Payload's built-in login field, overridden only to add access: the login address
      // is also the person's mailbox, so only super admins may change it.
      name: "email",
      type: "email",
      required: true,
      unique: true,
      index: true,
      label: "Login email",
      access: { update: ({ req }) => isSuperAdmin(req.user) },
      admin: { description: `Staff sign in with their ${mailDomainLabel()} address.` },
    },
    // Layout-only groups (no name): sections on the Settings page and the staff
    // edit page. They change nothing in the database or the API.
    {
      type: "group",
      label: "Profile",
      admin: { description: "How you appear to the rest of the team." },
      fields: [
        { name: "name", type: "text", label: "Full name" },
        {
          name: "personalEmail",
          type: "email",
          label: "Personal email (for password links)",
          index: true,
          access: { create: ({ req }) => isSuperAdmin(req.user), update: ({ req }) => isSuperAdmin(req.user) },
          admin: {
            description:
              "Set-password and forgot-password links are sent here, not to the domain address, so the person can always get back in.",
          },
        },
        {
          name: "inviteActions",
          type: "ui",
          admin: {
            condition: (data) => Boolean(data?.id),
            components: { Field: "/payload/components/ResendInvite#ResendInvite" },
          },
        },
      ],
    },
    {
      type: "group",
      label: "Access",
      admin: { description: "What this person can see and change. Only super administrators can change roles." },
      fields: [
        {
          name: "roles",
          type: "select",
          hasMany: true,
          required: true,
          saveToJWT: true,
          options: ROLE_OPTIONS,
          access: {
            // Only super admins assign roles, so no one can escalate their own access.
            create: ({ req }) => isSuperAdmin(req.user),
            update: ({ req }) => isSuperAdmin(req.user),
          },
          admin: { description: "Grant only the roles this person needs (least privilege)." },
        },
      ],
    },
    {
      name: "mailbox",
      type: "group",
      label: "Webmail mailbox",
      admin: {
        description: "Used by /webmail. The person also needs the Mail role.",
        condition: (data) => Boolean(data?.roles?.some((r: string) => r === "mail" || r === "super_admin")),
      },
      fields: [
        {
          name: "localPart",
          type: "text",
          label: "Email address (before the @)",
          unique: true,
          index: true,
          access: { create: ({ req }) => isSuperAdmin(req.user), update: ({ req }) => isSuperAdmin(req.user) },
          validate: (value: unknown) =>
            value == null || value === "" || isValidLocalPart(String(value))
              ? true
              : "Use lowercase letters, numbers, dots, dashes or underscores (e.g. ali or ali.raza).",
          hooks: { beforeValidate: [({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value)] },
          admin: {
            description: `Set automatically when the login email is on ${mailDomainLabel()}. For example "ali" gives ali@${mailDomainLabel()}.`,
          },
        },
        { name: "displayName", type: "text", label: "Name shown to recipients" },
        { name: "signature", type: "textarea", maxLength: 2000, label: "Signature" },
        {
          name: "catchAll",
          type: "checkbox",
          label: "Also receive mail sent to unknown addresses",
          access: { create: ({ req }) => isSuperAdmin(req.user), update: ({ req }) => isSuperAdmin(req.user) },
        },
      ],
    },
    {
      // Settings page only: the "Unsaved changes" bar that replaces the Save button there.
      name: "saveBar",
      type: "ui",
      admin: { components: { Field: "/payload/components/SaveBar#SaveBar" } },
    },
  ],
  hooks: {
    beforeOperation: [
      async ({ operation, req, args }) => {
        if (operation !== "create") return args;
        const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true, req });
        if (totalDocs > 0) return args;
        // First-user bootstrap: only the address named in BOOTSTRAP_ADMIN_EMAIL may claim the site.
        const allowed = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
        const email = String(args.data?.email ?? "")
          .trim()
          .toLowerCase();
        if (!allowed || email !== allowed) {
          throw new APIError("The first administrator must use the configured bootstrap email address.", 403);
        }
        args.data = { ...args.data, roles: ["super_admin"] };
        return args;
      },
    ],
    beforeChange: [
      ({ data, originalDoc, req, operation }) => {
        // A super admin cannot remove their own super admin role (avoids locking everyone out).
        if (
          operation === "update" &&
          originalDoc?.id === req.user?.id &&
          isSuperAdmin(originalDoc) &&
          Array.isArray(data.roles) &&
          !data.roles.includes("super_admin")
        ) {
          throw new APIError("You cannot remove your own super administrator role.", 400);
        }
        // A login on our mail domain is also the person's mailbox, so the two never drift apart.
        const local = typeof data.email === "string" ? localPartOf(data.email) : null;
        if (local) data.mailbox = { ...(originalDoc?.mailbox ?? {}), ...(data.mailbox ?? {}), localPart: local };
        return data;
      },
    ],
    afterLogin: [
      async ({ req, user }) => {
        await auditLogin(req, user.id);
      },
    ],
    afterChange: [auditCollectionChange],
    afterDelete: [auditCollectionDelete],
  },
  timestamps: true,
};
