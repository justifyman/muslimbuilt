"use client";

import { Loader2, MessagesSquare, RotateCw } from "@/components/icons";
import { useCallback } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { useInfinite } from "@/components/shared/use-infinite";
import { Button } from "@/components/ui/button";
import { loadFeed, type LoadFeedInput } from "@/lib/actions/posts";
import type { PostCardData } from "@/lib/queries/posts";
import { PostCard } from "./post-card";

export function Feed({
  initial,
  nextOffset,
  query,
  viewerId,
  showCommunity = true,
  canModerate = false,
  empty,
}: {
  initial: PostCardData[];
  nextOffset: number | null;
  query: Omit<LoadFeedInput, "offset">;
  viewerId: string | null;
  showCommunity?: boolean;
  canModerate?: boolean;
  empty?: React.ReactNode;
}) {
  const queryKey = JSON.stringify(query);
  const load = useCallback(
    async (offset: number) => {
      const res = await loadFeed({ ...(JSON.parse(queryKey) as LoadFeedInput), offset });
      return { items: res.posts, nextOffset: res.nextOffset };
    },
    [queryKey],
  );
  const { items, hasMore, pending, error, loadMore, sentinel } = useInfinite(initial, nextOffset, load);

  if (!items.length) {
    return <>{empty ?? <EmptyState icon={MessagesSquare} title="Nothing here yet" description="Be the first to start a conversation." />}</>;
  }

  return (
    <div className="-mx-3 grid">
      {items.map((p) => (
        <div key={p.id} className="border-b">
          <PostCard post={p} viewerId={viewerId} showCommunity={showCommunity} canModerate={canModerate} />
        </div>
      ))}
      <div ref={sentinel} />
      {pending ? (
        <div className="flex justify-center py-6 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : error ? (
        <div className="flex justify-center py-4">
          <Button variant="outline" size="sm" onClick={loadMore}>
            <RotateCw /> Couldn&apos;t load more — retry
          </Button>
        </div>
      ) : !hasMore && items.length > 4 ? (
        <p className="py-8 text-center text-[15px] text-muted-foreground">You&apos;re all caught up.</p>
      ) : null}
    </div>
  );
}

export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="-mx-3 grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border-b px-3 py-4">
          <div className="flex items-center gap-2">
            <div className="size-5 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-40 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="mt-3 h-5 w-3/4 animate-pulse rounded-md bg-muted" />
          <div className="mt-2 h-3.5 w-full animate-pulse rounded-md bg-muted" />
          <div className="mt-1.5 h-3.5 w-2/3 animate-pulse rounded-md bg-muted" />
          {i === 0 ? <div className="mt-3 h-56 animate-pulse rounded-md bg-muted" /> : null}
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-24 animate-pulse rounded-md bg-muted" />
            <div className="h-7 w-20 animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
