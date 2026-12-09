"use client";

import Link from "next/link";
import { HoverCard } from "radix-ui";
import type { UserRef } from "@/lib/queries/shared";
import { FollowButton } from "./follow-button";
import { UserAvatar } from "./user-avatar";

/**
 * Peerlist's user hover card: rest the pointer on someone's avatar or name and, after a beat, a
 * card eases in under it with their picture, name, handle and headline, and a dark Follow button.
 * Touch screens skip it (a tap just follows the link).
 */
export function AuthorCard({
  user,
  following,
  viewerId,
  children,
}: {
  user: UserRef & { headline?: string };
  following: boolean;
  viewerId?: string | null;
  children: React.ReactNode;
}) {
  const canFollow = !!viewerId && viewerId !== user.id;
  return (
    <HoverCard.Root openDelay={450} closeDelay={120}>
      <HoverCard.Trigger asChild>{children}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          side="bottom"
          align="start"
          sideOffset={8}
          className="z-50 w-80 rounded-xl border bg-popover p-4 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.08)] outline-none data-[side=bottom]:slide-in-from-top-1 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="flex items-start justify-between gap-3">
            <Link href={`/u/${user.username}`}>
              <UserAvatar user={user} className="size-14" />
            </Link>
            {canFollow ? <FollowButton userId={user.id} following={following} tone="dark" /> : null}
          </div>
          <Link href={`/u/${user.username}`} className="mt-3 block text-[16px] leading-5 font-semibold text-foreground hover:underline">
            {user.displayName}
          </Link>
          <p className="mt-0.5 text-[13px] text-muted-foreground">@{user.username}</p>
          {user.headline ? <p className="mt-2 text-[14px] leading-5 text-content">{user.headline}</p> : null}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
