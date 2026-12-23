import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ThreadList } from "@/components/webmail/ThreadList";
import { isView, listThreads, PAGE_SIZE, type MailView } from "@/lib/mail/queries";
import { getMailSession } from "@/lib/mail/session";

const TITLES: Record<MailView, string> = {
  inbox: "Inbox",
  starred: "Starred",
  sent: "Sent",
  archive: "Archive",
  spam: "Spam",
  trash: "Trash",
  search: "Search results",
};

export default function FolderPage(props: PageProps<"/webmail/[folder]">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Folder {...props} />
    </Suspense>
  );
}

function ListSkeleton() {
  return (
    <div className="flex-1 animate-pulse p-4" role="status" aria-label="Loading">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="mb-3 h-6 rounded bg-[#16164f]/5" />
      ))}
    </div>
  );
}

async function Folder({ params, searchParams }: PageProps<"/webmail/[folder]">) {
  const { folder } = await params;
  if (!isView(folder)) notFound();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 300) : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const s = await getMailSession();
  if (!s.ok) return null; // the layout shows the sign-in gate
  const { rows, total, pages } = await listThreads(s.payload, s.user, folder, { page, q });
  return (
    <ThreadList
      key={`${folder}-${q}-${page}`}
      view={folder}
      title={TITLES[folder]}
      rows={rows}
      page={page}
      pages={pages}
      total={total}
      pageSize={PAGE_SIZE}
      q={q || undefined}
    />
  );
}
