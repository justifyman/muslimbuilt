"use client";

import { MoreHorizontal } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { Viewer } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { CreateMenu } from "./create-menu";
import { Logo } from "./logo";
import { SIDE_LINKS, YOU_LINKS, type NavItem } from "./nav-config";
import { hrefFor, isItemActive, UnreadBadge, type NavViewer } from "./nav-links";
import { UserMenu } from "./user-menu";

/** A row of the left column: the icon and the name, grey until it's the page you're on. */
function SideLink({ item, pathname, viewer, badge = 0 }: { item: NavItem; pathname: string; viewer: NavViewer; badge?: number }) {
  const on = isItemActive(pathname, item, viewer);
  const Icon = item.icon;
  return (
    <Link
      href={hrefFor(item, viewer)}
      aria-current={on ? "page" : undefined}
      aria-label={badge ? `${item.label} (${badge} unread)` : undefined}
      className={cn(
        "group flex h-10 items-center gap-3 rounded-lg px-3 text-[14px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        on ? "bg-secondary font-semibold text-foreground" : "font-medium text-muted-foreground hover:bg-hover hover:text-foreground",
      )}
    >
      <span className="relative">
        <Icon className={cn("size-5 transition-transform duration-200 group-hover:scale-105", on && "text-foreground")} />
        <UnreadBadge count={badge} className="-top-1.5 -right-2" />
      </span>
      {item.label}
    </Link>
  );
}

/**
 * The left column, as Peerlist draws its own: the mark at the top on the same 64px line as the
 * other columns' headers, the sections, your own pages, then Create and your account at the foot.
 * Signed out, the foot invites you in instead.
 */
export function SideNav({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  const pathname = usePathname();
  const nav: NavViewer = viewer ? { username: viewer.username } : null;
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b px-5">
        <Logo />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 scrollbar-none">
        <nav aria-label="Main" className="grid gap-0.5">
          {SIDE_LINKS.map((item) => (
            <SideLink key={item.href} item={item} pathname={pathname} viewer={nav} />
          ))}
        </nav>
        {viewer ? (
          <nav aria-label="You" className="mt-4 grid gap-0.5 border-t pt-4">
            {YOU_LINKS.map((item) => (
              <SideLink key={item.href} item={item} pathname={pathname} viewer={nav} badge={item.key === "notifications" ? unread : 0} />
            ))}
          </nav>
        ) : null}
      </div>
      <div className="shrink-0 border-t p-3">
        {viewer ? (
          <div className="grid gap-2">
            <CreateMenu side="top" />
            <UserMenu
              viewer={viewer}
              align="start"
              className="w-full rounded-lg"
              trigger={
                <span className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-hover">
                  <UserAvatar user={viewer} className="size-8" />
                  <span className="min-w-0 flex-1 leading-4">
                    <span className="block truncate text-[13px] font-semibold text-foreground">{viewer.displayName}</span>
                    <span className="block truncate text-[12px] text-muted-foreground">@{viewer.username}</span>
                  </span>
                  <MoreHorizontal className="size-[18px] text-muted-foreground" />
                </span>
              }
            />
          </div>
        ) : (
          // Same card as the "Show what you build." box in the right rail, with the glow in the opposite corner,
          // so the two read as one sweep from bottom left (here) to top right (there).
          <div className="grid gap-2 rounded-xl border bg-[radial-gradient(120%_100%_at_0%_100%,var(--gold-soft),transparent_60%)] p-3">
            <p className="text-[17px] leading-[22px] font-semibold tracking-[-0.02em] text-foreground">Show the ummah what you’ve made</p>
            <p className="text-[12px] leading-4 text-muted-foreground">Join to post, upvote, save and follow makers.</p>
            <Link href="/signup" className="mt-1 inline-flex h-9 items-center justify-center rounded-lg bg-foreground px-3 text-[14px] font-semibold text-background transition-[transform,opacity] hover:opacity-90 active:scale-[0.98]">
              Sign up
            </Link>
            <Link href="/login" className="inline-flex h-9 items-center justify-center rounded-lg border bg-background px-3 text-[14px] font-semibold text-foreground transition-colors hover:bg-hover">
              Log in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

/** The left column's outline while we find out who's signed in. */
export function SideNavFallback() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b px-5">
        <Logo />
      </div>
      <div className="grid gap-1.5 px-3 py-4">
        {SIDE_LINKS.map((item) => (
          <div key={item.href} className="flex h-10 items-center gap-3 px-3 text-[14px] font-medium text-muted-foreground">
            <item.icon className="size-5" /> {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
