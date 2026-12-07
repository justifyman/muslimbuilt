import { Rocket, Users } from "@/components/icons";
import Link from "next/link";
import { Suspense } from "react";
import { HomeList, HomeListSkeleton } from "@/components/home/home-list";
import { TopMakings, TopMakingsSkeleton } from "@/components/home/top-makings";
import { EmptyState } from "@/components/shared/empty-state";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/lib/auth";
import { HOME_TABS, parseHomeTab, type HomeTab } from "@/lib/home";
import { getHomePage } from "@/lib/queries/home";

function HomeTabs({ active }: { active: HomeTab }) {
  return (
    <div className="sticky top-14 z-20 bg-background/90 backdrop-blur-md">
      <TabsNav active={active} tabs={[...HOME_TABS]} />
    </div>
  );
}

/**
 * A launch board: the week's top three makings, then a ranked list of things people made,
 * with forum posts, gallery pieces and directory listings mixed in now and then.
 */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <h1 className="sr-only">bayin: what Muslim creatives are making</h1>
      <Suspense fallback={<TopMakingsSkeleton />}>
        <TopMakings />
      </Suspense>
      <Suspense
        fallback={
          <>
            <HomeTabs active="today" />
            <HomeListSkeleton />
          </>
        }
      >
        <HomeMain searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function HomeMain({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  // Older links used ?feed=following.
  const tab = parseHomeTab(sp.feed === "following" ? "following" : sp.tab);
  const viewer = await getViewer();
  const { items, nextPage } = await getHomePage({ tab, page: 0, viewerId: viewer?.id ?? null });

  return (
    <>
      <HomeTabs active={tab} />
      <HomeList
        key={tab}
        tab={tab}
        initial={items}
        nextPage={nextPage}
        empty={
          tab === "following" ? (
            <EmptyState
              className="mt-6"
              icon={Users}
              title={viewer ? "Nothing from people you follow yet" : "Log in to see who you follow"}
              description={
                viewer
                  ? "Follow creators whose work inspires you and what they make will show up here, newest first."
                  : "Follow creators and what they make will appear here, newest first."
              }
              action={
                <Button asChild>
                  <Link href={viewer ? "/discover" : "/login?next=/?tab=following"}>{viewer ? "Find creators" : "Log in"}</Link>
                </Button>
              }
            />
          ) : (
            <EmptyState
              className="mt-6"
              icon={Rocket}
              title="Nothing made yet"
              description="bayin is just getting started. Share a project or show something you made."
              action={
                <Button asChild>
                  <Link href="/projects/new">Share a project</Link>
                </Button>
              }
            />
          )
        }
      />
    </>
  );
}
