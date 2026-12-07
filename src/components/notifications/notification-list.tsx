"use client";

import { AtSign, Bell, CheckCheck, FolderKanban, HandHeart, Heart, Loader2, MessageCircle, Reply, Shield, UserPlus } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import type { NotificationType } from "@/db/schema";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/social";
import { NOTIFICATION_VERBS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ICONS: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  follow: UserPlus,
  comment: MessageCircle,
  reply: Reply,
  like: Heart,
  collab_interest: HandHeart,
  contributor: FolderKanban,
  moderator: Shield,
};

export type NotificationItem = {
  id: string;
  type: NotificationType;
  subject: string | null;
  excerpt: string | null;
  link: string;
  readAt: Date | null;
  createdAt: Date;
  actor: { id: string; username: string; displayName: string; avatarUrl: string | null } | null;
};

export function NotificationList({ items }: { items: NotificationItem[] }) {
  const router = useRouter();
  const [read, setRead] = useState<Set<string>>(() => new Set(items.filter((i) => i.readAt).map((i) => i.id)));
  const [pending, startTransition] = useTransition();
  const unread = items.filter((i) => !read.has(i.id)).length;

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[15px] text-muted-foreground">{unread ? `${unread} unread` : "You're all caught up"}</p>
        <Button
          variant="ghost"
          size="sm"
          disabled={!unread || pending}
          onClick={() =>
            startTransition(async () => {
              const res = await markAllNotificationsRead();
              if (res.ok) {
                setRead(new Set(items.map((i) => i.id)));
                toast.success("All caught up");
              } else toast.error(res.error);
            })
          }
        >
          {pending ? <Loader2 className="animate-spin" /> : <CheckCheck />} Mark all as read
        </Button>
      </div>
      <ul className="divide-y overflow-hidden rounded-md border">
        {items.map((n) => {
          const Icon = ICONS[n.type] ?? Bell;
          const isUnread = !read.has(n.id);
          return (
            <li key={n.id}>
              <Link
                href={n.link}
                onClick={() => {
                  if (!isUnread) return;
                  setRead((s) => new Set(s).add(n.id));
                  void markNotificationRead(n.id).then(() => router.refresh());
                }}
                className={cn("flex gap-3 p-4 transition-colors hover:bg-muted/60", isUnread && "bg-primary/[0.04]")}
              >
                <span className="relative shrink-0">
                  {n.actor ? <UserAvatar user={n.actor} className="size-10" /> : <span className="grid size-10 place-items-center rounded-full bg-muted"><AtSign className="size-4" /></span>}
                  <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground">
                    <Icon className="size-2.5" />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px]">
                    <span className="font-bold">{n.actor?.displayName ?? "Someone"}</span> {NOTIFICATION_VERBS[n.type]}
                    {n.subject && n.type !== "follow" ? <span className="font-medium"> {n.subject}</span> : null}
                  </span>
                  {n.excerpt ? <span className="mt-0.5 line-clamp-2 block text-[15px] text-muted-foreground">“{n.excerpt}”</span> : null}
                  <span className="mt-1 block text-sm text-muted-foreground">
                    <TimeAgo date={n.createdAt} />
                  </span>
                </span>
                {isUnread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
