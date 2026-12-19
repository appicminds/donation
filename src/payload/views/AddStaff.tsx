import { DefaultTemplate } from "@payloadcms/next/templates";
import { Gutter } from "@payloadcms/ui";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import type { ReactNode } from "react";
import { mailDomain } from "@/lib/mail/address";
import { isVerifiedSuperAdmin } from "../endpoints/staffInvite";
import { ROLE_OPTIONS } from "../roles";
import { AddStaffForm } from "./AddStaffForm";

/** /admin/staff/new — replaces Payload's create-user screen, which always asks for a password. */
export async function AddStaff({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  if (!req.user) redirect("/admin/login?redirect=%2Fadmin%2Fstaff%2Fnew");

  const template = (children: ReactNode) => (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>{children}</Gutter>
    </DefaultTemplate>
  );

  if (!(await isVerifiedSuperAdmin(req))) {
    return template(
      <>
        <h1>Add staff member</h1>
        <p>Only super administrators can add staff.</p>
      </>,
    );
  }

  const domain = mailDomain();
  if (!domain) {
    return template(
      <>
        <h1>Add staff member</h1>
        <p>
          Staff addresses need the <code>MAIL_DOMAIN</code> setting on the server (for example{" "}
          <code>comfortkwawmemorialfund.org</code>). Add it in Coolify and redeploy, then come back here.
        </p>
      </>,
    );
  }

  return template(<AddStaffForm domain={domain} roles={ROLE_OPTIONS} />);
}
