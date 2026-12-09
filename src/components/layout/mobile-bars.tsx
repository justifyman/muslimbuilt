"use client";

import { Bell, Briefcase, Images, LayoutGrid, MessagesSquare, PenSquare } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Viewer } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { CreateMenu } from "./create-menu";
import { LogoBadge, Wordmark } from "./logo";
import { MobileNav, MobileSearch } from "./mobile-nav";
import { DIRECTORY_MATCH, FORUM_MATCH, isActive } from "./nav-config";
import { UnreadBadge } from "./nav-links";
import { UserMenu } from "./user-menu";

/** Below 1024px: the bar across the top, as Peerlist's app has it: the menu and mark, then search, the bell and you. */
export function MobileTop({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 border-b bg-background/90 px-2 backdrop-blur-md lg:hidden">
      <MobileNav viewer={viewer} unread={unread} />
      <Link href="/" aria-label="muslimbuilt home" className="flex items-center gap-1.5 rounded-lg pr-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <LogoBadge className="size-7" />
        <Wordmark className="text-[19px] max-[359px]:hidden" />
      </Link>
      <div className="ml-auto flex items-center gap-0.5">
        <MobileSearch />
        {viewer ? (
          <>
            <Link href="/notifications" aria-label={unread ? `Notifications (${unread} unread)` : "Notifications"} className="relative grid size-10 place-items-center rounded-lg text-foreground hover:bg-hover">
              <Bell className="size-[22px]" />
              <UnreadBadge count={unread} className="top-1 right-1" />
            </Link>
            <UserMenu viewer={viewer} className="ml-1" />
          </>
        ) : (
          <Link href="/signup" className="ml-1 inline-flex h-9 items-center rounded-lg bg-primary px-3 text-[13px] font-semibold text-primary-foreground">
            Sign up
          </Link>
        )}
      </div>
    </header>
  );
}

function Tab({ href, label, icon: Icon, on, badge = 0 }: { href: string; label: string; icon: typeof LayoutGrid; on: boolean; badge?: number }) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={cn("relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold tracking-[0.06em] uppercase transition-colors", on ? "text-foreground" : "text-muted-foreground")}
    >
      {/* Peerlist marks the tab you're on with a short bar along the top edge. */}
      <span className={cn("absolute inset-x-3 top-0 h-0.5 rounded-full bg-foreground transition-opacity", on ? "opacity-100" : "opacity-0")} />
      <span className="relative">
        <Icon className={cn("size-[22px] transition-transform duration-200", on && "scale-110")} />
        <UnreadBadge count={badge} className="-top-1.5 -right-2.5" />
      </span>
      {label}
    </Link>
  );
}

/**
 * Below 1024px: the tab bar along the bottom, as Peerlist's app lays it out: the directory (home),
 * the forums, the create square, Jobs and Inbox.
 */
export function BottomNav({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <Tab href="/" label="Directory" icon={LayoutGrid} on={isActive(pathname, { href: "/", match: DIRECTORY_MATCH })} />
      <Tab href="/popular" label="Forums" icon={MessagesSquare} on={isActive(pathname, { href: "/popular", match: FORUM_MATCH })} />
      <div className="grid place-items-center">
        {viewer ? (
          <CreateMenu align="center" side="top">
            <button type="button" aria-label="Create" className="grid size-11 place-items-center rounded-xl bg-foreground text-background shadow-sm transition-transform active:scale-90">
              <PenSquare className="size-[22px]" />
            </button>
          </CreateMenu>
        ) : (
          <Link href="/signup" aria-label="Create" className="grid size-11 place-items-center rounded-xl bg-foreground text-background shadow-sm transition-transform active:scale-90">
            <PenSquare className="size-[22px]" />
          </Link>
        )}
      </div>
      <Tab href="/opportunities" label="Jobs" icon={Briefcase} on={isActive(pathname, { href: "/opportunities" })} />
      {viewer ? (
        <Tab href="/notifications" label="Inbox" icon={Bell} on={pathname.startsWith("/notifications")} badge={unread} />
      ) : (
        <Tab href="/gallery" label="Gallery" icon={Images} on={isActive(pathname, { href: "/gallery" })} />
      )}
    </nav>
  );
}
