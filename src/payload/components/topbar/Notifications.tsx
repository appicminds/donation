import type { PayloadRequest, ServerProps } from "payload";
import { loadNotifications } from "../../notifications";
import { NotificationsClient } from "./NotificationsClient";

/**
 * Top-bar bell: what needs the signed-in person's attention, recounted on every
 * page. Payload's page template passes its request in the server props (not in
 * the type); reading with it keeps the person's own access and 2-step check.
 */
export async function Notifications(props: ServerProps) {
  const req = (props as ServerProps & { req?: PayloadRequest }).req;
  if (!req?.user) return null;
  const items = await loadNotifications(req);
  return <NotificationsClient items={items} userKey={String(req.user.id)} />;
}
