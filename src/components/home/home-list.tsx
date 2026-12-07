"use client";

import { Loader2, RotateCw } from "@/components/icons";
import { useCallback } from "react";
import { useInfinite } from "@/components/shared/use-infinite";
import { Button } from "@/components/ui/button";
import { loadHomePage } from "@/lib/actions/home";
import type { HomeTab } from "@/lib/home";
import type { HomeItem } from "@/lib/queries/home";
import { DirectoryMix, ForumMix, GalleryMix, HomeDivider, MakingRow } from "./home-rows";

function Row({ item }: { item: HomeItem }) {
  switch (item.type) {
    case "making":
      return <MakingRow making={item.making} />;
    case "forum":
      return <ForumMix post={item.post} />;
    case "gallery":
      return <GalleryMix item={item.item} />;
    case "directory":
      return <DirectoryMix listing={item.listing} />;
    case "divider":
      return <HomeDivider label={item.label} />;
  }
}

/** The homepage list, loading the next page of makings (and their mixed-in picks) as you scroll. */
export function HomeList({ tab, initial, nextPage, empty }: { tab: HomeTab; initial: HomeItem[]; nextPage: number | null; empty: React.ReactNode }) {
  const load = useCallback(async (page: number) => {
    const res = await loadHomePage({ tab, page });
    return { items: res.items, nextOffset: res.nextPage };
  }, [tab]);
  const { items, hasMore, pending, error, loadMore, sentinel } = useInfinite(initial, nextPage, load);

  if (!items.length) return <>{empty}</>;
  return (
    <div>
      {items.map((item) => (
        <div key={item.id} data-kind={item.type} className={item.type === "divider" ? undefined : "border-b"}>
          <Row item={item} />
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
      ) : !hasMore && items.length > 6 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
      ) : null}
    </div>
  );
}

export function HomeListSkeleton() {
  return (
    <div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b py-4">
          <div className="size-16 animate-pulse rounded-md bg-muted" />
          <div className="grid flex-1 gap-2">
            <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-14 w-12 animate-pulse rounded-md bg-muted" />
        </div>
      ))}
    </div>
  );
}
