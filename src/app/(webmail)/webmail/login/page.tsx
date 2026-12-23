import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { mailDomain } from "@/lib/mail/address";
import { getMailSession } from "@/lib/mail/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in · Webmail" };

/** /webmail/login — Webmail's own sign-in. 2-step is asked only of people who turned it on. */
export default function WebmailLogin() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f5f7fc] px-4 py-10">
      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>
      <div className="w-full max-w-[420px] rounded-3xl bg-white px-6 py-10 shadow-sm sm:px-10">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="flex flex-col items-center rounded-xl" aria-label="Comfort Kwaw Memorial Fund home">
            {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand image */}
            <img src="/brand/logo.webp" alt="" width={219} height={52} className="h-[52px] w-auto" />
          </Link>
          <h1 className="mt-6 font-sans text-2xl font-normal">Sign in to Webmail</h1>
          <p className="mt-1 text-sm text-heading/70">Use your {mailDomain() ?? "staff"} email address.</p>
        </div>
        <LoginForm domain={mailDomain()} />
      </div>
    </main>
  );
}

async function AlreadySignedIn() {
  const s = await getMailSession();
  if (s.ok) redirect("/webmail/inbox");
  return null;
}
