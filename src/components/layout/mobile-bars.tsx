"use client";

import { Plus, Search } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Viewer } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";
import { isActive, SIDE_GROUPS } from "./nav-config";

const [primary, sections, personal] = SIDE_GROUPS;
const forum = sections.find((i) => i.href === "/popular")!;

function TabIcon({ icon: I }: { icon: React.ComponentType<{ className?: string }> }) {
  return <I className="size-[22px]" />;
}

/** On phones: the mark at the top, and five icons along the bottom. */
export function MobileTopBar({ drawer }: { drawer: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-30 grid h-14 grid-cols-3 items-center bg-background/90 px-3 backdrop-blur-md md:hidden">
      <div>{drawer}</div>
      <Link href="/" aria-label="bayin home" className="justify-self-center text-foreground">
        <LogoMark className="size-7" />
      </Link>
      <Link href="/search" aria-label="Search" className="grid size-10 place-items-center justify-self-end rounded-full text-foreground">
        <Search className="size-[18px]" />
      </Link>
    </div>
  );
}

export function MobileTabBar({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  const pathname = usePathname();
  const home = primary[0];
  const search = primary[1];
  const [activity, profile] = personal;
  const items = [
    { ...home, active: isActive(pathname, home) },
    { ...search, active: isActive(pathname, search) },
    null,
    viewer ? { ...activity, active: isActive(pathname, activity) } : { ...forum, active: isActive(pathname, forum) },
    { ...profile, href: viewer ? `/u/${viewer.username}` : "/login", active: !!viewer && pathname.startsWith(`/u/${viewer.username}`) },
  ];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid h-[62px] grid-cols-5 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      {items.map((it, i) =>
        it === null ? (
          <Link key="new" href="/submit" aria-label="New post" className="grid place-items-center">
            <span className="grid h-10 w-14 place-items-center rounded-[10px] bg-muted text-muted-foreground">
              <Plus className="size-[18px]" />
            </span>
          </Link>
        ) : (
          <Link
            key={i}
            href={it.href}
            aria-label={it.label}
            aria-current={it.active ? "page" : undefined}
            className={cn("relative grid place-items-center", it.active ? "text-foreground" : "text-faint")}
          >
            <TabIcon icon={it.active ? it.activeIcon : it.icon} />
            {it.key === "notifications" && unread ? <span className="absolute top-3.5 left-1/2 ml-2 size-1.5 rounded-full bg-destructive" /> : null}
          </Link>
        ),
      )}
    </nav>
  );
}
