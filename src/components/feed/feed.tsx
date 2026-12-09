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
    <div className="-mx-4 divide-y border-b">
      {items.map((p, i) => (
        // Posts that arrive as you scroll ease in; the first page is already there.
        <div key={p.id} className={i >= initial.length ? "animate-rise-in" : undefined}>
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
        <p className="py-8 text-center text-[14px] text-muted-foreground">You&apos;re all caught up.</p>
      ) : null}
    </div>
  );
}

export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="-mx-4 divide-y" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-3 px-4 py-4">
          <div className="size-10 shrink-0 animate-pulse rounded-full bg-secondary" />
          <div className="min-w-0 flex-1">
            <div className="h-3.5 w-36 animate-pulse rounded bg-secondary" />
            <div className="mt-2 h-3 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-4 w-4/5 animate-pulse rounded bg-secondary" />
            <div className="mt-2.5 h-3.5 w-full animate-pulse rounded bg-muted" />
            {i === 0 ? <div className="mt-3 h-56 w-full animate-pulse rounded-xl bg-muted" /> : null}
            <div className="mt-4 flex gap-6">
              <div className="h-4 w-10 animate-pulse rounded bg-muted" />
              <div className="h-4 w-10 animate-pulse rounded bg-muted" />
              <div className="h-4 w-6 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
