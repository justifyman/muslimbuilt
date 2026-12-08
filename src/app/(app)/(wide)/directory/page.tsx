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

export const metadata: Metadata = {
  title: "Directory",
  description: "A curated directory of Muslim creators, studios, agencies, products, organisations and resources.",
};

type SP = PageProps<"/directory">["searchParams"];

export default function DirectoryPage({ searchParams }: PageProps<"/directory">) {
  return (
    <>
      <PageHeader
        title="Directory"
        description="Creators, studios, agencies, products, organisations and tools — curated by the community."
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
    <div className="-mx-6 divide-y">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-3 px-6 py-4">
          <Skeleton className="size-9 rounded-[10px]" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-3.5 w-40 rounded-full" />
            <Skeleton className="h-3.5 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function DirectoryBody({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const category = LISTING_CATEGORIES.includes(sp.category as ListingCategory) ? (sp.category as ListingCategory) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const tag = typeof sp.tag === "string" ? sp.tag : undefined;
  const sort = sp.sort === "new" ? "new" : "popular";
  const viewer = await getViewer();
  const viewerId = viewer?.id ?? null;
  const filtering = !!(category || q || tag);

  const list = await listListings({ viewerId, category, q: q || undefined, tag, sort });

  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { category, q: q || undefined, tag, sort: sort === "popular" ? undefined : sort, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/directory?${s}` : "/directory";
  };

  return (
    <>
      <FilterBar
        label="Categories"
        search={<SearchField action="/directory" placeholder="Search the directory" defaultValue={q} hidden={{ category }} />}
        sort={
          <TabsNav
            size="sm"
            active={sort}
            tabs={[
              { value: "popular", label: "Top", href: href({ sort: undefined }) },
              { value: "new", label: "Newest", href: href({ sort: "new" }) },
            ]}
          />
        }
      >
        <Link href={href({ category: undefined })} className={chip(!category)}>
          All
        </Link>
        {LISTING_CATEGORIES.map((c) => (
          <Link key={c} href={href({ category: c })} className={chip(category === c)}>
            {LISTING_CATEGORY_META[c].plural}
          </Link>
        ))}
      </FilterBar>
      {q || tag ? <ResultsNote clearHref={href({ q: undefined, tag: undefined })}>{q ? <>Results for “{q}”</> : <>Tagged #{tag}</>}</ResultsNote> : null}
      {list.listings.length ? (
        <ListingList initial={list.listings} nextOffset={list.nextOffset} query={{ category, q: q || undefined, tag, sort }} />
      ) : (
        <EmptyState
          className="mt-10"
          icon={Store}
          title={filtering ? "No listings match" : "The directory is empty"}
          description={filtering ? "Try another category or search term." : "Be the first to add a creator, studio or product."}
          action={
            <Button asChild>
              <Link href={filtering ? "/directory" : "/directory/submit"}>{filtering ? "Clear filters" : "Submit a listing"}</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
