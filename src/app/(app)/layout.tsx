import { Suspense } from "react";
import { BottomNav, MobileTop } from "@/components/layout/mobile-bars";
import { getNavState } from "@/components/layout/nav-state";
import { SideNav, SideNavFallback } from "@/components/layout/side-nav";
import { LogoBadge, Wordmark } from "@/components/layout/logo";

async function Side() {
  const { viewer, unread } = await getNavState();
  return <SideNav viewer={viewer} unread={unread} />;
}

async function PhoneBars() {
  const { viewer, unread } = await getNavState();
  return (
    <>
      <MobileTop viewer={viewer} unread={unread} />
      <BottomNav viewer={viewer} unread={unread} />
    </>
  );
}

/** The phone's top bar while we find out who's signed in. */
function PhoneBarsFallback() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background px-3 lg:hidden">
      <span className="size-10" />
      <LogoBadge className="size-7" />
      <Wordmark className="text-[19px]" />
    </header>
  );
}

/**
 * Every app page, framed the way Peerlist frames Scroll: a centred page split into columns by
 * hairlines that run its full height. The left column holds the mark and the sections; each
 * route group decides what goes beside it (the main column and the right-hand column, or one wide
 * column). Below 1024px the left column gives way to a top bar and a bottom tab bar.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1280px] min-[1296px]:border-x">
      <aside aria-label="Sections" className="sticky top-0 hidden h-dvh w-[248px] shrink-0 border-r lg:block">
        <Suspense fallback={<SideNavFallback />}>
          <Side />
        </Suspense>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<PhoneBarsFallback />}>
          <PhoneBars />
        </Suspense>
        {children}
      </div>
    </div>
  );
}
