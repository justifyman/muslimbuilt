"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isActive, NAV_ITEMS, type NavItem } from "./nav-config";

export type NavViewer = { username: string } | null;

export function hrefFor(item: NavItem, viewer: NavViewer) {
  return item.key === "profile" && viewer ? `/u/${viewer.username}` : item.href;
}

export function isItemActive(pathname: string | null, item: NavItem, viewer: NavViewer) {
  if (pathname === null) return false;
  if (item.key === "profile") {
    const href = hrefFor(item, viewer);
    return pathname === href || pathname.startsWith(`${href}/`);
  }
  return isActive(pathname, item);
}

/** The unread count on the notifications bell. */
export function UnreadBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "absolute -top-1.5 -right-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground ring-2 ring-background",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function NavList({
  pathname,
  viewer,
  unread,
  onNavigate,
}: {
  pathname: string | null;
  viewer: NavViewer;
  unread: number;
  onNavigate?: () => void;
}) {
  return (
    <nav className="grid gap-0.5" aria-label="Main">
      {NAV_ITEMS.filter((item) => !item.auth || viewer).map((item) => {
        const active = isItemActive(pathname, item, viewer);
        const Icon = item.icon;
        const badge = item.key === "notifications" ? unread : 0;
        return (
          <Link
            key={item.href}
            href={hrefFor(item, viewer)}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={badge ? `${item.label} (${badge} unread)` : undefined}
            className={cn(
              "flex h-11 items-center gap-3.5 rounded-md px-3 text-base leading-none text-foreground transition-colors hover:bg-muted",
              active ? "font-semibold" : "font-normal",
            )}
          >
            <span className="relative">
              <Icon className="size-[18px]" />
              <UnreadBadge count={badge} />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavLinks({ viewer, unread = 0, onNavigate }: { viewer: NavViewer; unread?: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavList pathname={pathname} viewer={viewer} unread={unread} onNavigate={onNavigate} />;
}
