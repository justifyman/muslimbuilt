import { Suspense } from "react";
import { ColumnHeader, ColumnHeaderView } from "@/components/layout/column-header";
import { Logo } from "@/components/layout/logo";
import { MobileTabBar, MobileTopBar } from "@/components/layout/mobile-bars";
import { MobileNav } from "@/components/layout/mobile-nav";
import { getNavState } from "@/components/layout/nav-state";
import { RightRail, RightRailSkeleton } from "@/components/layout/right-rail";
import { SideNav } from "@/components/layout/side-nav";

async function Navigation() {
  const { viewer, unread } = await getNavState();
  return (
    <>
      <SideNav viewer={viewer} unread={unread} />
      <MobileTopBar drawer={<MobileNav viewer={viewer} unread={unread} />} />
      <MobileTabBar viewer={viewer} unread={unread} />
    </>
  );
}

function NavigationFallback() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-[76px] px-[18px] pt-[19px] md:block nav:w-[250px] nav:px-[15px]">
      <div className="flex h-9 items-center justify-center nav:justify-start">
        <Logo className="nav:pl-[5px]" wordmark="wide" />
      </div>
    </aside>
  );
}

/**
 * Every app page, laid out like Threads: a sidebar fixed on the left, one 640px column centred
 * in the window, and a 278px column fixed to the right edge (from 1290px wide). On phones, a bar
 * at the top and five icons at the bottom.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<NavigationFallback />}>
        <Navigation />
      </Suspense>
      <div className="max-md:pb-[62px] md:pl-[76px] nav:pl-0">
        <main className="mx-auto w-full max-w-[640px] min-w-0">
          <Suspense fallback={<ColumnHeaderView title="" />}>
            <ColumnHeader />
          </Suspense>
          <div className="column min-h-[calc(100dvh-72px)] px-6 pt-2 pb-16 max-sm:rounded-none max-sm:border-x-0">{children}</div>
        </main>
      </div>
      <aside className="fixed top-0 right-5 hidden h-dvh w-[278px] overflow-y-auto pt-[18px] pb-8 scrollbar-none rail:block" aria-label="Trending">
        <Suspense fallback={<RightRailSkeleton />}>
          <RightRail />
        </Suspense>
      </aside>
    </>
  );
}
