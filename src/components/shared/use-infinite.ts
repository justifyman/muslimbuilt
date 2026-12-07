"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";

/**
 * Accumulates pages from a loader and fetches the next one when the sentinel
 * scrolls into view.
 */
export function useInfinite<T>(
  initial: T[],
  initialNext: number | null,
  load: (offset: number) => Promise<{ items: T[]; nextOffset: number | null }>,
) {
  const [items, setItems] = useState(initial);
  const [next, setNext] = useState(initialNext);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);
  const loading = useRef(false);

  // Reset when the server sends a fresh first page (e.g. filters changed).
  const [prevInitial, setPrevInitial] = useState(initial);
  if (prevInitial !== initial) {
    setPrevInitial(initial);
    setItems(initial);
    setNext(initialNext);
    setError(false);
  }

  const loadMore = useCallback(() => {
    if (next === null || loading.current) return;
    loading.current = true;
    setError(false);
    startTransition(async () => {
      try {
        const page = await load(next);
        setItems((prev) => {
          const seen = new Set(prev.map((p) => (p as { id?: string }).id));
          return [...prev, ...page.items.filter((p) => !seen.has((p as { id?: string }).id))];
        });
        setNext(page.nextOffset);
      } catch {
        setError(true);
      } finally {
        loading.current = false;
      }
    });
  }, [next, load]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || next === null || error) return;
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && loadMore(), { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, next, error]);

  return { items, setItems, hasMore: next !== null, pending, error, loadMore, sentinel };
}
