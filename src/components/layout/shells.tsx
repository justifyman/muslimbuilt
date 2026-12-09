import { Suspense } from "react";
import { getNavState } from "./nav-state";
import { RightRail, RightRailSkeleton } from "./right-rail";
import { TopActions, TopActionsFallback } from "./top-actions";

async function Actions() {
  const { viewer, unread } = await getNavState();
  return <TopActions viewer={viewer} unread={unread} />;
}

/**
 * Most pages, laid out like Peerlist's Scroll: the main column, and from 1280px the right-hand
 * column beside it behind a hairline, with search, the bell and your avatar along its top.
 */
export function RailShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 items-start">
      <main className="min-h-dvh min-w-0 flex-1 px-4 pb-24 lg:pb-16 xl:border-r">{children}</main>
      <aside aria-label="What's happening" className="sticky top-0 hidden h-dvh w-[340px] shrink-0 flex-col xl:flex">
        <Suspense fallback={<TopActionsFallback />}>
          <Actions />
        </Suspense>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-10 scrollbar-none">
          <Suspense fallback={<RightRailSkeleton />}>
            <RightRail />
          </Suspense>
        </div>
      </aside>
    </div>
  );
}

/** Pages that need the whole width beside the left column, like the gallery's wall of pins. */
export function FullShell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-dvh min-w-0 flex-1 px-4 pb-24 lg:pb-16">{children}</main>;
}
