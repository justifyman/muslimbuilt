"use client";

import { Loader2, RotateCw } from "@/components/icons";
import { useCallback } from "react";
import { useInfinite } from "@/components/shared/use-infinite";
import { Button } from "@/components/ui/button";
import { loadGallery } from "@/lib/actions/gallery";
import type { GalleryCardData, GallerySort } from "@/lib/queries/gallery";
import type { GalleryCategory } from "@/db/schema";
import { Masonry } from "./masonry";

/** Endless masonry feed backed by the loadGallery server action. */
export function GalleryGrid({
  initial,
  nextOffset,
  query,
  maxColumns,
  showAuthor,
}: {
  initial: GalleryCardData[];
  nextOffset: number | null;
  query: { category?: GalleryCategory; q?: string; tag?: string; authorId?: string; collectionId?: string; sort?: GallerySort };
  maxColumns?: number;
  showAuthor?: boolean;
}) {
  const key = JSON.stringify(query);
  const load = useCallback(async (offset: number) => {
    const res = await loadGallery({ ...JSON.parse(key), offset });
    return { items: res.items, nextOffset: res.nextOffset };
  }, [key]);
  const { items, hasMore, pending, error, loadMore, sentinel } = useInfinite(initial, nextOffset, load);
  return (
    <div>
      <Masonry items={items} maxColumns={maxColumns} showAuthor={showAuthor} />
      <div ref={sentinel} className="h-px" />
      {pending ? (
        <div className="flex justify-center py-8 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : error ? (
        <div className="flex justify-center py-6">
          <Button variant="outline" size="sm" onClick={loadMore}>
            <RotateCw /> Couldn&apos;t load more — retry
          </Button>
        </div>
      ) : !hasMore && items.length > 12 ? (
        <p className="py-8 text-center text-[12px] text-muted-foreground">You&apos;ve seen it all — for now.</p>
      ) : null}
    </div>
  );
}
