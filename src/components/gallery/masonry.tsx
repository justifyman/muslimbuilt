"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { GalleryCardData } from "@/lib/queries/gallery";
import { cn } from "@/lib/utils";
import { GalleryCard, galleryRatio } from "./gallery-card";

// Pinterest's wall: a column for roughly every 250px of width.
const BREAKPOINTS: [number, number][] = [
  [1800, 8],
  [1560, 7],
  [1300, 6],
  [1050, 5],
  [800, 4],
  [540, 3],
  [0, 2],
];

function columnsFor(width: number, max: number) {
  for (const [min, cols] of BREAKPOINTS) if (width >= min) return Math.min(cols, max);
  return 2;
}

/**
 * Balanced masonry: each item goes into the currently shortest column (using
 * stored aspect ratios), so appending a page never reshuffles earlier items.
 */
export function Masonry({
  items,
  maxColumns = 8,
  showAuthor = true,
  className,
}: {
  items: GalleryCardData[];
  maxColumns?: number;
  showAuthor?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(Math.min(4, maxColumns));

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setCols(columnsFor(el.clientWidth, maxColumns));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxColumns]);

  const columns = useMemo(() => {
    const out: GalleryCardData[][] = Array.from({ length: cols }, () => []);
    const heights = new Array(cols).fill(0);
    for (const item of items) {
      const ratio = galleryRatio(item.media);
      let shortest = 0;
      for (let i = 1; i < cols; i++) if (heights[i] < heights[shortest] - 0.01) shortest = i;
      out[shortest]!.push(item);
      heights[shortest] += ratio + (showAuthor ? 0.2 : 0.12);
    }
    return out;
  }, [items, cols, showAuthor]);

  return (
    <div ref={ref} className={cn("flex gap-4", className)}>
      {columns.map((col, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col gap-4">
          {col.map((item) => (
            <GalleryCard key={item.id} item={item} showAuthor={showAuthor} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function MasonrySkeleton({ count = 15 }: { count?: number }) {
  const heights = [280, 360, 220, 320, 260, 400, 240, 300];
  return (
    <div className="columns-2 gap-4 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 2xl:columns-7">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="mb-4 break-inside-avoid">
          <div className="animate-pulse rounded-2xl bg-muted" style={{ height: heights[i % heights.length] }} />
          <div className="mt-2 h-3 w-24 animate-pulse rounded-full bg-muted" />
        </div>
      ))}
    </div>
  );
}
