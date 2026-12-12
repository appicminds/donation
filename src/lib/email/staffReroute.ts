import type { EmailAdapter, Payload } from "payload";

/**
 * Staff log in with their domain address (ali@comfortkwawmemorialfund.org).
 * A password link sent there would land in the webmail they cannot open
 * while locked out, so password emails go to their personal address instead.
 */
export const RESET_SUBJECT = "Set a new password for your Comfort Kwaw Memorial Fund account";

type AddressLike = string | { name?: string; address?: string } | null | undefined;
type Recipient = AddressLike | AddressLike[];
type MessageLike = { to?: unknown; subject?: unknown };

/** The single address a message is going to, or null when it has several or none. */
export function singleRecipient(to: Recipient): string | null {
  if (!to) return null;
  const list = Array.isArray(to) ? to : [to];
  if (list.length !== 1) return null;
  const one = list[0];
  const address = typeof one === "string" ? one : one?.address;
  return address ? address.trim().toLowerCase() : null;
}

/**
 * Where a message should go. Only password emails are redirected, and only
 * when the account has a personal address; everything else is unchanged.
 */
export function rerouteRecipient(
  message: MessageLike,
  personalEmailFor: (loginEmail: string) => string | null | undefined,
): string | null {
  if (message.subject !== RESET_SUBJECT) return null;
  const login = singleRecipient(message.to as Recipient);
  if (!login) return null;
  const personal = personalEmailFor(login)?.trim();
  return personal && personal.toLowerCase() !== login ? personal : null;
}

async function personalEmailOf(payload: Payload, loginEmail: string): Promise<string | null> {
  const { docs } = await payload.find({
    collection: "users",
    where: { email: { equals: loginEmail } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    select: { personalEmail: true },
  });
  return (docs[0] as { personalEmail?: string | null } | undefined)?.personalEmail ?? null;
}

/** Wraps an email adapter so password emails reach the person's personal inbox. */
export function withStaffReroute(adapter: EmailAdapter): EmailAdapter {
  return (args) => {
    const inner = adapter(args);
    return {
      ...inner,
      sendEmail: async (message) => {
        if (message.subject === RESET_SUBJECT) {
          const login = singleRecipient(message.to as Recipient);
          const personal = login ? await personalEmailOf(args.payload, login) : null;
          const to = rerouteRecipient(message as MessageLike, () => personal);
          if (to) return inner.sendEmail({ ...message, to });
        }
        return inner.sendEmail(message);
      },
    };
  };
}
