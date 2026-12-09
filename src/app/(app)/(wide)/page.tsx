import { Plus, Store } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListingList } from "@/components/directory/listing-list";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { FilterBar, ResultsNote } from "@/components/shared/filter-bar";
import { SearchField } from "@/components/shared/search-field";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LISTING_CATEGORIES, type ListingCategory } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import { listListings } from "@/lib/queries/listings";

// Home is the directory. The title stays the plain site name (from the root layout).
export const metadata: Metadata = {
  description:
    "muslimbuilt is a curated directory of what Muslims are building: creators, studios, agencies, products, organisations and tools, with forums to talk shop.",
};

type SP = PageProps<"/">["searchParams"];

/**
 * The home page is the directory, ranked like Peerlist's Spotlight: category chips, search, Top or
 * Newest, then the listings with their upvote boxes. (/directory redirects here; a listing's own
 * page stays at /directory/<slug>.)
 */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <PageHeader
        title="Directory"
        description="Creators, studios, agencies, products, organisations and tools by the ummah."
        actions={
          <Button asChild>
            <Link href="/directory/submit">
              <Plus /> Submit a listing
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<DirectorySkeleton />}>
        <DirectoryBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function DirectorySkeleton() {
  return (
    <div className="-mx-4 grid gap-1 pt-[60px]">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5">
          <Skeleton className="size-16 rounded-xl" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-40 rounded-full" />
            <Skeleton className="h-3.5 w-2/3 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-md" />
          </div>
          <Skeleton className="h-14 w-[52px] rounded-xl" />
        </div>
      ))}
    </div>
  );
}

async function DirectoryBody({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const category = LISTING_CATEGORIES.includes(sp.category as ListingCategory)
    ? (sp.category as ListingCategory)
    : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const tag = typeof sp.tag === "string" ? sp.tag : undefined;
  const sort = sp.sort === "new" ? "new" : "popular";
  const viewer = await getViewer();
  const viewerId = viewer?.id ?? null;
  const filtering = !!(category || q || tag);

  const list = await listListings({
    viewerId,
    category,
    q: q || undefined,
    tag,
    sort,
  });

  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = {
      category,
      q: q || undefined,
      tag,
      sort: sort === "popular" ? undefined : sort,
      ...patch,
    };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <FilterBar
        label="Categories"
        search={
          <SearchField
            action="/"
            placeholder="Search the directory"
            defaultValue={q}
            hidden={{ category }}
          />
        }
        sort={
          <TabsNav
            size="sm"
            active={sort}
            tabs={[
              {
                value: "popular",
                label: "Top",
                href: href({ sort: undefined }),
              },
              { value: "new", label: "Newest", href: href({ sort: "new" }) },
            ]}
          />
        }
      >
        <Link href={href({ category: undefined })} className={chip(!category)}>
          All
        </Link>
        {LISTING_CATEGORIES.map((c) => (
          <Link
            key={c}
            href={href({ category: c })}
            className={chip(category === c)}
          >
            {LISTING_CATEGORY_META[c].plural}
          </Link>
        ))}
      </FilterBar>
      {q || tag ? (
        <ResultsNote clearHref={href({ q: undefined, tag: undefined })}>
          {q ? <>Results for “{q}”</> : <>Tagged #{tag}</>}
        </ResultsNote>
      ) : null}
      {list.listings.length ? (
        <>
          {sort === "popular" ? (
            <h2 className="pt-6 pb-1 text-[18px] leading-6 font-semibold tracking-[-0.01em]">
              {category
                ? `Top ${LISTING_CATEGORY_META[category].plural.toLowerCase()}`
                : "Top in the directory"}
            </h2>
          ) : null}
          <ListingList
            initial={list.listings}
            nextOffset={list.nextOffset}
            query={{ category, q: q || undefined, tag, sort }}
          />
        </>
      ) : (
        <EmptyState
          className="mt-10"
          icon={Store}
          title={filtering ? "No listings match" : "The directory is empty"}
          description={
            filtering
              ? "Try another category or search term."
              : "Be the first to add a creator, studio or product."
          }
          action={
            <Button asChild>
              <Link href={filtering ? "/" : "/directory/submit"}>
                {filtering ? "Clear filters" : "Submit a listing"}
              </Link>
            </Button>
          }
        />
      )}
    </>
  );
}
