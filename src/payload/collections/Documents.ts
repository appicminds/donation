import { APIError, type Access, type CollectionConfig } from "payload";
import { totpAccess } from "payload-totp";
import { auditCollectionChange, auditCollectionDelete } from "../audit";
import { revalidateCms } from "../revalidate";
import { hasRole, isStaff, isSuperAdmin } from "../roles";

const staffRead = totpAccess(({ req }) => isStaff(req.user));

/** Visitors may download only documents approved for public download; staff see all of them. */
const readDocuments: Access = (args) => (args.req.user ? staffRead(args) : { approvedForPublic: { equals: true } });

/** PDFs such as full impact reports. Stored privately, like images; served only through access checks. */
export const Documents: CollectionConfig = {
  slug: "documents",
  labels: { singular: "Document", plural: "Documents" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["filename", "title", "approvedForPublic", "updatedAt"],
    group: "Charitable work",
    description: "PDF reports. Remove personal details before uploading.",
  },
  access: {
    read: readDocuments,
    create: ({ req }) => hasRole(req.user, "editor", "publisher"),
    update: ({ req }) => hasRole(req.user, "editor", "publisher"),
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  custom: { totp: { disableAccessWrapper: { read: true } } },
  upload: { mimeTypes: ["application/pdf"] },
  fields: [
    { name: "title", type: "text", required: true, admin: { description: "Shown as the download link’s text." } },
    {
      name: "approvedForPublic",
      type: "checkbox",
      label: "Approved for public download",
      defaultValue: false,
      access: { update: ({ req }) => hasRole(req.user, "publisher") },
      admin: {
        position: "sidebar",
        description: "Only publishers can approve. Check it contains no personal details.",
      },
    },
  ],
  hooks: {
    beforeOperation: [
      ({ operation, args }) => {
        if (operation === "create" && process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
          throw new APIError("File storage is not set up yet, so documents can't be uploaded on the live site.", 503);
        }
        return args;
      },
    ],
    afterChange: [auditCollectionChange, () => revalidateCms()],
    afterDelete: [auditCollectionDelete, () => revalidateCms()],
  },
};
