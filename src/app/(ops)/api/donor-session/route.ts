import { connection } from "next/server";
import { currentDonor, donorSignInReady } from "@/lib/donors/server";

/**
 * Whether the header should open the sign-in pop-up (pages are static, so the
 * header cannot know). False for a contributor who is already signed in, or
 * while sign-in is unavailable: the account page covers both. Says nothing
 * about who is signed in. Never cached.
 */
export async function GET() {
  await connection(); // never prerendered: the build has neither the visitor's cookie nor the server's settings
  const canSignIn = donorSignInReady() && !(await currentDonor());
  return Response.json({ canSignIn }, { headers: { "cache-control": "private, no-store" } });
}
