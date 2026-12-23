"use client";

import type { ComponentProps } from "react";
import { DefaultEditView } from "@payloadcms/ui";

/** Payload's own account form, rendered as Payload does here: no props, all from the document context. */
export function AccountForm() {
  return <DefaultEditView {...({} as ComponentProps<typeof DefaultEditView>)} />;
}
