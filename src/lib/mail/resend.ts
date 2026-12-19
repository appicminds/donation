import "server-only";
import { Resend } from "resend";

let client: Resend | null = null;

/** The Resend SDK client, or null when RESEND_API_KEY is not set (local development). */
export function resendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  client ??= new Resend(key);
  return client;
}
