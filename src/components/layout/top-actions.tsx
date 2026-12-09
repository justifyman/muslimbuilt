"use client";

import { Bell } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Viewer } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { UnreadBadge } from "./nav-links";
import { SearchBox } from "./search-box";
import { UserMenu } from "./user-menu";

/** Peerlist's square, outlined icon button (the bell, back arrows, settings). */
export const ICON_BUTTON =
  "relative grid size-9 shrink-0 place-items-center rounded-lg border bg-background text-foreground shadow-xs transition-[background-color,transform] outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-95";

/**
 * The right column's header, on the same 64px line as the page title beside it: search, then the
 * bell and your avatar, as Peerlist puts "Search Peerlist", the bell and you up there. Signed
 * out, Log in takes the bell's place: the sign-up card sits right under it in the column.
 */
export function TopActions({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  const pathname = usePathname();
  return (
    <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SearchBox compact className="min-w-0 flex-1" />
      {viewer ? (
        <>
          <Link
            href="/notifications"
            aria-label={unread ? `Notifications (${unread} unread)` : "Notifications"}
            className={cn(ICON_BUTTON, pathname.startsWith("/notifications") && "bg-secondary")}
          >
            <Bell className="size-[18px]" />
            <UnreadBadge count={unread} className="-top-1.5 -right-1.5" />
          </Link>
          <UserMenu viewer={viewer} />
        </>
      ) : (
        <Link href="/login" className="inline-flex h-9 shrink-0 items-center rounded-lg border px-3 text-[13px] font-semibold text-foreground shadow-xs transition-colors hover:bg-hover">
          Log in
        </Link>
      )}
    </div>
  );
}

export function TopActionsFallback() {
  return (
    <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <div className="h-9 flex-1 rounded-lg border bg-background" />
      <div className="size-9 rounded-lg border" />
      <div className="size-9 rounded-full bg-secondary" />
    </div>
  );
}
