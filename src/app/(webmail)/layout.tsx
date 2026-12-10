import type { Metadata, Viewport } from "next";
import { fontVariables } from "../fonts";
import "../globals.css";
import "./webmail.css";

export const metadata: Metadata = {
  title: "Webmail",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f6f3f8" };

/** /webmail has its own root layout: a full-screen app, not the public site's shell. */
export default function WebmailRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="webmail">{children}</body>
    </html>
  );
}
