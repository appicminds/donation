import { redirect } from "next/navigation";

export default function WebmailHome() {
  redirect("/webmail/inbox");
}
