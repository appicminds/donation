import { APIError, type CollectionConfig } from "payload";
import { auditCollectionChange, auditCollectionDelete, auditLogin } from "../audit";
import { isValidLocalPart, mailDomainLabel } from "@/lib/mail/address";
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
    defaultColumns: ["email", "name", "roles"],
    group: "Settings",
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 2 * 60 * 60,
    cookies: { sameSite: "Strict", secure: isProd },
  },
  access: {
    admin: ({ req }) => isStaff(req.user),
    read: ({ req }) => (isSuperAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: ({ req }) => isSuperAdmin(req.user),
    update: ({ req }) => (isSuperAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  fields: [
    { name: "name", type: "text" },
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
          admin: { description: `For example "ali" gives ali@${mailDomainLabel()}.` },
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
