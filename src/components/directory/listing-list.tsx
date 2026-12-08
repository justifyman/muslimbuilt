"use client";

import { Loader2, RotateCw } from "@/components/icons";
import { useCallback } from "react";
import { useInfinite } from "@/components/shared/use-infinite";
import { Button } from "@/components/ui/button";
import type { ListingCategory } from "@/db/schema";
import { loadListings } from "@/lib/actions/listings";
import type { ListingCardData } from "@/lib/queries/listings";
import { ListingCard } from "./listing-card";

export function ListingList({
  initial,
  nextOffset,
  query,
}: {
  initial: ListingCardData[];
  nextOffset: number | null;
  query: { category?: ListingCategory; q?: string; tag?: string; sort?: "popular" | "new" | "featured" };
}) {
  const key = JSON.stringify(query);
  const load = useCallback(async (offset: number) => {
    const res = await loadListings({ ...JSON.parse(key), offset });
    return { items: res.listings, nextOffset: res.nextOffset };
  }, [key]);
  const { items, pending, error, loadMore, sentinel } = useInfinite(initial, nextOffset, load);
  return (
    <div className="-mx-6 divide-y">
      {items.map((l) => (
        <ListingCard key={l.id} listing={l} />
      ))}
      <div ref={sentinel} className="col-span-full" />
      {pending ? (
        <div className="flex justify-center py-4 text-muted-foreground col-span-full">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : error ? (
        <Button variant="outline" size="sm" className="mx-auto col-span-full" onClick={loadMore}>
          <RotateCw /> Retry
        </Button>
      ) : null}
    </div>
  );
}
