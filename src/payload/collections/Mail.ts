import type { Access, CollectionConfig } from "payload";
import { hasRole } from "../roles";

/**
 * Webmail storage. Every record belongs to one staff mailbox (`owner`).
 * Only the owner can read or change it, even super admins see only their own mail.
 * Nothing is created or deleted through the REST API: /webmail's server actions and
 * the Resend webhook write through the Local API after their own checks.
 * Hidden from the admin navigation: the interface is /webmail.
 */
const ownMail: Access = ({ req }) =>
  req.user && req.user.collection === "users" && hasRole(req.user, "mail") ? { owner: { equals: req.user.id } } : false;
const never: Access = () => false;

const owner = {
  name: "owner",
  type: "relationship" as const,
  relationTo: "users" as const,
  required: true,
  index: true,
};

export const MAIL_FOLDERS = ["inbox", "sent", "drafts", "archive", "spam", "trash"] as const;
export type MailFolder = (typeof MAIL_FOLDERS)[number];

export const MAIL_STATUSES = [
  "received",
  "draft",
  "queued",
  "sent",
  "delivered",
  "delayed",
  "bounced",
  "complained",
  "failed",
] as const;

export const MailThreads: CollectionConfig = {
  slug: "mail-threads",
  labels: { singular: "Mail thread", plural: "Mail threads" },
  admin: { hidden: true, useAsTitle: "subject" },
  access: { read: ownMail, update: ownMail, create: never, delete: never },
  fields: [
    owner,
    { name: "subject", type: "text" },
    { name: "normalizedSubject", type: "text", index: true },
    { name: "participants", type: "json" },
    { name: "snippet", type: "text" },
    { name: "lastMessageAt", type: "date", index: true },
    { name: "messageCount", type: "number", defaultValue: 0 },
    { name: "unreadCount", type: "number", defaultValue: 0 },
    {
      name: "folder",
      type: "select",
      required: true,
      defaultValue: "inbox",
      index: true,
      options: MAIL_FOLDERS.map((f) => ({ label: f, value: f })),
    },
    { name: "starred", type: "checkbox", defaultValue: false, index: true },
    // The Sent view lists every thread with a message from this mailbox, whatever its folder.
    { name: "hasSent", type: "checkbox", defaultValue: false, index: true },
    { name: "hasAttachments", type: "checkbox", defaultValue: false },
  ],
  timestamps: true,
};

export const MailMessages: CollectionConfig = {
  slug: "mail-messages",
  labels: { singular: "Mail message", plural: "Mail messages" },
  admin: { hidden: true, useAsTitle: "subject" },
  access: { read: ownMail, update: ownMail, create: never, delete: never },
  fields: [
    owner,
    { name: "thread", type: "relationship", relationTo: "mail-threads", required: true, index: true },
    {
      name: "direction",
      type: "select",
      required: true,
      options: [
        { label: "Received", value: "in" },
        { label: "Sent", value: "out" },
      ],
    },
    { name: "read", type: "checkbox", defaultValue: false },
    { name: "fromName", type: "text" },
    { name: "fromEmail", type: "text", index: true },
    { name: "to", type: "json" },
    { name: "cc", type: "json" },
    { name: "bcc", type: "json" },
    { name: "replyTo", type: "text" },
    { name: "subject", type: "text" },
    { name: "snippet", type: "text" },
    { name: "text", type: "textarea" },
    { name: "html", type: "textarea" },
    { name: "messageIdHeader", type: "text", index: true },
    { name: "inReplyTo", type: "text" },
    { name: "references", type: "textarea" },
    { name: "resendEmailId", type: "text", index: true },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "received",
      options: MAIL_STATUSES.map((s) => ({ label: s, value: s })),
    },
    { name: "statusDetail", type: "text" },
    { name: "openedAt", type: "date" },
    { name: "sentAt", type: "date", index: true },
    { name: "spamVerdict", type: "text" },
  ],
  timestamps: true,
};

/** Attachment metadata. The bytes live on disk (MAIL_FILES_DIR) under a random key, served by /webmail only. */
export const MailAttachments: CollectionConfig = {
  slug: "mail-attachments",
  labels: { singular: "Mail attachment", plural: "Mail attachments" },
  admin: { hidden: true, useAsTitle: "filename" },
  access: { read: ownMail, update: never, create: never, delete: never },
  fields: [
    owner,
    { name: "message", type: "relationship", relationTo: "mail-messages", index: true },
    { name: "filename", type: "text", required: true },
    { name: "contentType", type: "text" },
    { name: "size", type: "number" },
    { name: "storageKey", type: "text", required: true, unique: true },
    { name: "contentId", type: "text" },
    { name: "inline", type: "checkbox", defaultValue: false },
  ],
  timestamps: true,
};

/** Resend webhook receipts: the dedupe key for retried deliveries (Svix message id). */
export const MailEvents: CollectionConfig = {
  slug: "mail-events",
  labels: { singular: "Mail event", plural: "Mail events" },
  admin: { hidden: true, useAsTitle: "type" },
  access: { read: ({ req }) => hasRole(req.user, "super_admin"), create: never, update: never, delete: never },
  fields: [
    { name: "webhookId", type: "text", required: true, unique: true, index: true },
    { name: "type", type: "text", required: true },
    { name: "resendEmailId", type: "text", index: true },
    { name: "outcome", type: "text" },
  ],
  timestamps: true,
};
