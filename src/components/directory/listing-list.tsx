"use client";

import { Loader2, RotateCw } from "@/components/icons";
import { useCallback } from "react";
import { useInfinite } from "@/components/shared/use-infinite";
import { Button } from "@/components/ui/button";
import type { ListingCategory } from "@/db/schema";
import { loadListings } from "@/lib/actions/listings";
import type { ListingCardData } from "@/lib/queries/listings";
import { ListingRow } from "./listing-card";

const DAY = 86_400_000;

/** Which launch day a listing falls under, counted in the viewer's own days. */
function dayLabel(date: Date | string | undefined) {
  if (!date) return null;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const t = new Date(date).getTime();
  if (t >= start.getTime()) return "Today";
  if (t >= start.getTime() - DAY) return "Yesterday";
  if (t >= start.getTime() - 6 * DAY) return "Earlier this week";
  if (t >= start.getTime() - 29 * DAY) return "Earlier this month";
  return "Older";
}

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
  // Newest first reads like Product Hunt's launch days: Today, Yesterday, This week, and so on;
  // the other orders are numbered, as its leaderboards are.
  const byDay = query.sort === "new";
  return (
    <div className="-mx-4 grid gap-1 pt-2">
      {items.map((l, i) => {
        const label = byDay ? dayLabel(l.createdAt) : null;
        const heading = byDay && label !== dayLabel(items[i - 1]?.createdAt) ? label : null;
        return (
          <div key={l.id}>
            {heading ? (
              <h2 className="px-4 pt-6 pb-1 text-[20px] leading-7 font-semibold text-foreground" suppressHydrationWarning>
                {heading}
              </h2>
            ) : null}
            <ListingRow listing={l} rank={byDay ? undefined : i + 1} />
          </div>
        );
      })}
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
