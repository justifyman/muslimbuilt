import { Plus, Search, Store } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListingFeatureCard } from "@/components/directory/listing-card";
import { ListingList } from "@/components/directory/listing-list";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { LISTING_CATEGORIES, type ListingCategory } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import { getCategoryCounts, listListings } from "@/lib/queries/listings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Directory",
  description: "A curated directory of Muslim creators, studios, agencies, products, organisations and resources.",
};

type SP = PageProps<"/directory">["searchParams"];

export default function DirectoryPage({ searchParams }: PageProps<"/directory">) {
  return (
    <div className="grid gap-8">
      <div>
        <PageHeader
          className="mb-4"
          title="Directory"
          description="Creators, studios, agencies, products, organisations and tools — curated by the community and upvoted by people who use them."
          actions={
            <Button asChild size="lg">
              <Link href="/directory/submit">
                <Plus /> Submit a listing
              </Link>
            </Button>
          }
        />
        <form action="/directory" role="search" className="relative max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" placeholder="Search the directory" aria-label="Search the directory" className="h-11 pl-10" />
        </form>
      </div>

      <Suspense fallback={<DirectorySkeleton />}>
        <DirectoryBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function DirectorySkeleton() {
  return (
    <div className="grid gap-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-md" />
        ))}
      </div>
      <div className="grid gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-md" />
        ))}
      </div>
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

  const [featured, list, counts] = await Promise.all([
    filtering ? Promise.resolve({ listings: [] }) : listListings({ viewerId, featured: true, sort: "popular", limit: 4 }),
    listListings({ viewerId, category, q: q || undefined, tag, sort }),
    getCategoryCounts(),
  ]);

  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { category, q: q || undefined, tag, sort: sort === "popular" ? undefined : sort, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/directory?${s}` : "/directory";
  };
  const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);

  return (
    <div className="grid gap-10">
      {featured.listings.length ? (
        <section>
          <h2 className="mb-4 text-xl font-bold tracking-tight">Featured this week</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.listings.map((l) => (
              <ListingFeatureCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <section className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight">
              {q ? `Results for “${q}”` : tag ? `#${tag}` : category ? LISTING_CATEGORY_META[category].plural : "All listings"}
            </h2>
            <TabsNav
              size="sm"
              active={sort}
              tabs={[
                { value: "popular", label: "Most upvoted", href: href({ sort: undefined }) },
                { value: "new", label: "Newest", href: href({ sort: "new" }) },
              ]}
            />
          </div>
          {list.listings.length ? (
            <ListingList initial={list.listings} nextOffset={list.nextOffset} query={{ category, q: q || undefined, tag, sort }} />
          ) : (
            <EmptyState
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
        </section>

        <aside className="grid h-fit gap-4 lg:sticky lg:top-20">
          <nav className="rounded-md border p-2" aria-label="Categories">
            <Link
              href={href({ category: undefined })}
              className={cn("flex h-11 items-center justify-between rounded-md px-3 text-[15px] hover:bg-muted", !category && "bg-muted font-bold")}
            >
              All categories <span className="text-sm text-muted-foreground tabular-nums">{total}</span>
            </Link>
            {LISTING_CATEGORIES.map((c) => {
              const meta = LISTING_CATEGORY_META[c];
              return (
                <Link
                  key={c}
                  href={href({ category: c })}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-md px-3 text-[15px] hover:bg-muted",
                    category === c && "bg-muted font-bold",
                  )}
                >
                  <span className="grid size-7 shrink-0 place-items-center text-muted-foreground">
                    <meta.icon className="size-4" />
                  </span>
                  <span className="flex-1">{meta.plural}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">{counts[c] ?? 0}</span>
                </Link>
              );
            })}
          </nav>
          <div className="rounded-md border p-5">
            <p className="text-lg leading-snug font-bold tracking-tight">Get your work in front of the community.</p>
            <p className="mt-1.5 text-[15px] text-muted-foreground">List yourself, your studio, product or initiative — it&apos;s free.</p>
            <Button asChild className="mt-4 w-full">
              <Link href="/directory/submit">Submit a listing</Link>
            </Button>
            {viewer ? (
              <Button asChild variant="ghost" className="mt-2 w-full">
                <Link href="/directory/mine">Manage your listings</Link>
              </Button>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
