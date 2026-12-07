import { Bell } from "@/components/icons";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateMenu } from "./create-menu";
import { HeaderNav, HeaderNavStatic } from "./header-nav";
import { Logo } from "./logo";
import { MobileNav, MobileSearch } from "./mobile-nav";
import { UnreadBadge } from "./nav-links";
import { getNavState } from "./nav-state";
import { SearchBox } from "./search-box";
import { UserMenu } from "./user-menu";

async function DrawerSlot() {
  const { viewer, unread } = await getNavState();
  return <MobileNav viewer={viewer} unread={unread} />;
}

async function AccountActions() {
  const { viewer, unread } = await getNavState();
  if (!viewer) {
    return (
      <>
        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/signup">Sign up</Link>
        </Button>
      </>
    );
  }
  return (
    <>
      <CreateMenu variant="header" />
      <Link
        href="/notifications"
        aria-label={unread ? `Notifications (${unread} unread)` : "Notifications"}
        className="relative grid size-9 place-items-center rounded-md text-foreground transition-colors hover:bg-muted"
      >
        <Bell className="size-[18px]" />
        <UnreadBadge count={unread} className="-top-0.5 -right-0.5" />
      </Link>
      <UserMenu viewer={viewer} />
    </>
  );
}

/** Product Hunt-style top bar: wordmark, section links, search, then create / alerts / account. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-2 px-4 lg:gap-6">
        <div className="lg:hidden">
          <Suspense fallback={<Skeleton className="size-9" />}>
            <DrawerSlot />
          </Suspense>
        </div>
        <Logo className="mr-1" />
        <Suspense fallback={<HeaderNavStatic />}>
          <HeaderNav />
        </Suspense>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <SearchBox compact className="hidden w-56 md:block xl:w-64" />
          <MobileSearch className="md:hidden" />
          <Suspense fallback={<Skeleton className="h-9 w-24" />}>
            <AccountActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
