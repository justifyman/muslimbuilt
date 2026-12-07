import Link from "next/link";
import { Suspense } from "react";
import { TopOfWeek, TopOfWeekSkeleton } from "@/components/home/top-of-week";
import { getNavState } from "@/components/layout/nav-state";
import { Button } from "@/components/ui/button";

async function JoinCard() {
  const { viewer } = await getNavState();
  if (viewer) return null;
  return (
    <section className="border-b pb-6">
      <h2 className="text-[15px] font-semibold">New to bayin?</h2>
      <p className="mt-1 text-sm text-muted-foreground">Share what you make, follow creators and join the conversation.</p>
      <Button asChild size="sm" className="mt-3 w-full">
        <Link href="/signup">Create account</Link>
      </Button>
    </section>
  );
}

/** The homepage and forum pages: a main column, with this week's top picks on the right. */
export default function FeedLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <main className="min-h-dvh min-w-0 pt-6 pb-20">{children}</main>
      <aside className="hidden lg:block" aria-label="Top of the week">
        <div className="sticky top-14 grid max-h-[calc(100dvh-3.5rem)] gap-6 overflow-y-auto pt-6 pb-10 scrollbar-none">
          <Suspense fallback={null}>
            <JoinCard />
          </Suspense>
          <Suspense fallback={<TopOfWeekSkeleton />}>
            <TopOfWeek />
          </Suspense>
        </div>
      </aside>
    </div>
  );
}
