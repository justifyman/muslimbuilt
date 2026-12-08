import { Users } from "@/components/icons";
import Link from "next/link";
import { Suspense } from "react";
import { Feed, FeedSkeleton } from "@/components/feed/feed";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { getViewer, type Viewer } from "@/lib/auth";
import { getFeed } from "@/lib/queries/posts";

/** Home: the feed, For you or Following (switched from the column header). */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <h1 className="sr-only">bayin: what Muslim makers are sharing</h1>
      <Suspense fallback={<FeedSkeleton count={4} />}>
        <HomeFeed searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** "What's new?": the first row of the feed, a shortcut to posting. */
function Composer({ viewer }: { viewer: Viewer }) {
  return (
    <div className="-mx-6 flex items-center gap-3 border-b px-6 pt-[14px] pb-4">
      <UserAvatar user={viewer} className="size-9" />
      <Link href="/submit" className="min-w-0 flex-1 py-2 text-[15px] text-muted-foreground">
        What&apos;s new?
      </Link>
      <Button asChild variant="outline" className="h-9 rounded-[10px] px-4 text-[15px] font-semibold shadow-none">
        <Link href="/submit">Post</Link>
      </Button>
    </div>
  );
}

async function HomeFeed({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  // Older links used ?feed=following.
  const following = sp.tab === "following" || sp.feed === "following";
  const viewer = await getViewer();
  const viewerId = viewer?.id ?? null;
  const feed = following ? "following" : "home";
  const { posts, nextOffset } = await getFeed({ feed, viewerId });

  return (
    <>
      {viewer ? <Composer viewer={viewer} /> : null}
      {posts.length ? (
        <Feed key={feed} initial={posts} nextOffset={nextOffset} query={{ feed }} viewerId={viewerId} />
      ) : (
        <EmptyState
          className="mt-10"
          icon={Users}
          title={viewer ? "Nothing from people you follow yet" : "Log in to see who you follow"}
          description="Follow makers whose work inspires you, and what they post will show up here."
          action={
            <Button asChild className="rounded-[10px]">
              <Link href={viewer ? "/discover" : "/login?next=/?tab=following"}>{viewer ? "Find people to follow" : "Log in"}</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
