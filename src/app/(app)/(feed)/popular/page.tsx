import { Flame } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Feed, FeedSkeleton } from "@/components/feed/feed";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { POST_TYPES, type PostType } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { POST_TYPE_META } from "@/lib/constants";
import { getFeed, type TopRange } from "@/lib/queries/posts";

export const metadata: Metadata = { title: "Popular" };

const RANGES: { value: TopRange; label: string }[] = [
  { value: "day", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
  { value: "all", label: "All time" },
];

export default function PopularPage({ searchParams }: PageProps<"/popular">) {
  return (
    <>
      <PageHeader
        eyebrow={
          <span className="flex items-center gap-1.5">
            <Flame className="size-3.5 text-upvote" /> Popular
          </span>
        }
        title="The best of muslimbuilt"
        description="Top discussions, showcases and ideas from every community."
      />
      <Suspense fallback={<FeedSkeleton />}>
        <PopularFeed searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PopularFeed({ searchParams }: { searchParams: PageProps<"/popular">["searchParams"] }) {
  const sp = await searchParams;
  const range = (RANGES.some((r) => r.value === sp.t) ? sp.t : "week") as TopRange;
  const type = POST_TYPES.includes(sp.type as PostType) ? (sp.type as PostType) : undefined;
  const viewer = await getViewer();
  const { posts, nextOffset } = await getFeed({ feed: "popular", sort: "top", range, type, viewerId: viewer?.id ?? null });
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { t: range, type, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    return `/popular?${p.toString()}`;
  };
  return (
    <div className="grid">
      <div className="grid">
        <TabsNav active={range} tabs={RANGES.map((r) => ({ value: r.value, label: r.label, href: qs({ t: r.value }) }))} />
        <FilterBar label="Post types">
          <Link href={qs({ type: undefined })} scroll={false} className={chip(!type)}>
            All
          </Link>
          {POST_TYPES.map((t) => (
            <Link key={t} href={qs({ type: t })} scroll={false} className={chip(type === t)}>
              {POST_TYPE_META[t].label}
            </Link>
          ))}
        </FilterBar>
      </div>
      <Feed
        key={`${range}-${type}`}
        initial={posts}
        nextOffset={nextOffset}
        query={{ feed: "popular", sort: "top", range, type }}
        viewerId={viewer?.id ?? null}
      />
    </div>
  );
}
