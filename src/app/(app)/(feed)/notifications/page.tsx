import { Bell } from "@/components/icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { NotificationList } from "@/components/notifications/notification-list";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireViewer } from "@/lib/auth";
import { listNotifications } from "@/lib/queries/notifications";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <>
      <PageHeader title="Notifications" description="Follows, comments, replies, likes and collaboration interest." />
      <Suspense
        fallback={
          <div className="grid gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-md" />
            ))}
          </div>
        }
      >
        <List />
      </Suspense>
    </>
  );
}

async function List() {
  const viewer = await requireViewer("/notifications");
  const items = await listNotifications(viewer.id);
  if (!items.length) {
    return <EmptyState icon={Bell} title="No notifications yet" description="When people follow you, comment on your work or reply to you, it'll show up here." />;
  }
  return <NotificationList items={items.map((n) => ({ ...n, actor: n.actor?.id ? n.actor : null }))} />;
}
