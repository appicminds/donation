import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import { buildConfig } from "payload";
import { payloadTotp } from "payload-totp";
import sharp from "sharp";
import { withStaffReroute } from "./lib/email/staffReroute";
import { migrations } from "./migrations";
import { authCopy } from "./payload/authCopy";
import { AuditLogs } from "./payload/collections/AuditLogs";
import { ContactMessages } from "./payload/collections/ContactMessages";
import { Documents } from "./payload/collections/Documents";
import { DonorLoginTokens } from "./payload/collections/DonorLoginTokens";
import { Donors } from "./payload/collections/Donors";
import { ImpactReports } from "./payload/collections/ImpactReports";
import { Initiatives } from "./payload/collections/Initiatives";
import { MailAttachments, MailEvents, MailMessages, MailThreads } from "./payload/collections/Mail";
import { Media } from "./payload/collections/Media";
import { Memories } from "./payload/collections/Memories";
import { PaymentEvents, Payments, Refunds } from "./payload/collections/Payments";
import { Projects } from "./payload/collections/Projects";
import { ProjectUpdates } from "./payload/collections/ProjectUpdates";
import { Users } from "./payload/collections/Users";
import { privateBlobStorage } from "./payload/storage/privateBlob";
import { HomepageContent, LegacyContent } from "./payload/globals/content";
import { SiteSettings } from "./payload/globals/SiteSettings";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? "",
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL,
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: " · Comfort Kwaw Memorial Fund admin",
      // The fund's emblem in the browser tab, not Payload's (files in src/app and public/brand).
      icons: [
        { rel: "icon", type: "image/x-icon", url: "/favicon.ico" },
        { rel: "icon", type: "image/png", sizes: "192x192", url: "/icon.png" },
        { rel: "apple-touch-icon", sizes: "180x180", url: "/apple-icon.png" },
      ],
    },
    importMap: { baseDir: path.resolve(dirname) },
    // No Gravatar: it would send staff email hashes to a third party, and the CSP blocks it anyway.
    avatar: { Component: "/payload/components/AdminAvatar#AdminAvatar" },
    // Success and error notices: pop-up cards, styled in custom.scss.
    toast: { position: "top-center", duration: 6000 },
    components: {
      graphics: {
        Logo: "/payload/components/AdminLogo#AdminLogo",
        Icon: "/payload/components/AdminIcon#AdminIcon",
      },
      // Sidebar: brand and Dashboard on top; role shortcuts below the collections.
      beforeNavLinks: ["/payload/components/nav/NavTop#NavTop"],
      afterNavLinks: ["/payload/components/nav/NavExtras#NavExtras"],
      // Top bar, right: View site, the notifications bell, then the account menu (Settings,
      // Log out). Payload renders this list in reverse, so it is written right to left.
      actions: [
        "/payload/components/topbar/AccountMenu#AccountMenu",
        "/payload/components/topbar/Notifications#Notifications",
        "/payload/components/HeaderActions#ViewSiteAction",
      ],
      beforeLogin: ["/payload/components/LoginExtras#LoginIntro"],
      afterLogin: ["/payload/components/LoginExtras#LoginFooter"],
      views: {
        // Admin home: work queues, unpublished pages, site status and shortcuts for each role.
        dashboard: { Component: "/payload/views/dashboard/Dashboard#Dashboard" },
        // Settings: a profile summary above Payload's own account form.
        account: { Component: "/payload/views/AccountView#AccountView" },
        finance: {
          Component: "/payload/views/FinanceDashboard#FinanceDashboard",
          path: "/finance",
          meta: { title: "Finance overview" },
        },
        addStaff: {
          Component: "/payload/views/AddStaff#AddStaff",
          path: "/staff/new",
          meta: { title: "Add staff member" },
        },
      },
    },
  },
  // Wording in Payload's own screens, in the admin's plain sentence-case voice.
  i18n: {
    translations: {
      en: {
        authentication: {
          account: "Settings",
          changePassword: "Change password",
          forceUnlock: "Unlock account",
        },
        general: {
          payloadSettings: "Preferences",
          adminTheme: "Theme",
          resetPreferences: "Reset preferences",
        },
      },
    },
  },
  collections: [
    Memories,
    Media,
    Initiatives,
    Projects,
    ProjectUpdates,
    ImpactReports,
    Documents,
    ContactMessages,
    Payments,
    Refunds,
    PaymentEvents,
    DonorLoginTokens,
    Donors,
    Users,
    AuditLogs,
    MailThreads,
    MailMessages,
    MailAttachments,
    MailEvents,
  ],
  globals: [HomepageContent, LegacyContent, SiteSettings],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    migrationDir: path.resolve(dirname, "migrations"),
    // Schema changes always go through committed migrations (npm run migrate:create),
    // never auto-push, so dev and production databases cannot drift.
    push: false,
    prodMigrations: migrations,
  }),
  // Transactional email via Resend when configured; otherwise Payload logs emails to the console.
  // Password emails for staff go to their personal address (see withStaffReroute).
  email: process.env.RESEND_API_KEY
    ? withStaffReroute(
        resendAdapter({
          apiKey: process.env.RESEND_API_KEY,
          defaultFromAddress: process.env.EMAIL_FROM_ADDRESS ?? "",
          defaultFromName: "Comfort Kwaw Memorial Fund",
        }),
      )
    : undefined,
  sharp,
  upload: { limits: { fileSize: 10 * 1024 * 1024 } },
  graphQL: { disable: true },
  telemetry: false,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  plugins: [
    // Private Vercel Blob store: files are served only through Payload's access-checked route.
    privateBlobStorage({ token: process.env.BLOB_READ_WRITE_TOKEN, collections: ["media", "documents"] }),
    // Must come after every plugin that adds collections: it wraps their access with TOTP verification (PRD §4.1 MFA).
    payloadTotp({
      collection: "users",
      forceSetup: true,
      // Dark-on-light QR code in dark mode too: some authenticator apps can't read an inverted one.
      forceWhiteBackgroundOnQrCode: true,
      totp: { issuer: "Comfort Kwaw Memorial Fund" },
    }),
    // Translations only (no collections), and must follow payloadTotp, which overwrites its own strings.
    authCopy,
  ],
});
