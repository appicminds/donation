import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PreviewBar } from "@/components/preview/PreviewBar";
import { site } from "@/content/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: `${site.name} | Forever Comfort`,
    template: `%s | ${site.name}`,
  },
  description:
    "A memorial honoring the life and legacy of Comfort Kwaw. Remember her, share a memory, and honor her memory.",
};

export const viewport: Viewport = {
  themeColor: "#260B35",
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SiteShell>{children}</SiteShell>
        <Suspense fallback={null}>
          <PreviewBar />
        </Suspense>
      </body>
    </html>
  );
}
