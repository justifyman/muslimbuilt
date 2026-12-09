import { ImagePlus, Images } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { MasonrySkeleton } from "@/components/gallery/masonry";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchField } from "@/components/shared/search-field";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { GALLERY_CATEGORY_LABELS } from "@/lib/constants";
import { listGallery, type GallerySort } from "@/lib/queries/gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Artwork, calligraphy, photography, design and more from Muslim creatives.",
};

type SP = PageProps<"/gallery">["searchParams"];

function parse(sp: Awaited<SP>) {
  const category = GALLERY_CATEGORIES.includes(sp.category as GalleryCategory) ? (sp.category as GalleryCategory) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const tag = typeof sp.tag === "string" ? sp.tag.slice(0, 40) : undefined;
  const sort: GallerySort = sp.sort === "new" || sp.sort === "top" ? sp.sort : "trending";
  return { category, q, tag, sort };
}

function href(state: ReturnType<typeof parse>, patch: Partial<Record<"category" | "q" | "tag" | "sort", string | undefined>>) {
  const merged = { category: state.category, q: state.q || undefined, tag: state.tag, sort: state.sort === "trending" ? undefined : state.sort, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/gallery?${s}` : "/gallery";
}

export default function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  return (
    <div className="grid grid-cols-1">
      <PageHeader
        className="mb-4"
        title="Gallery"
        description="Work from the community. Tap anything to see the story behind it."
        actions={
          <Button asChild size="sm">
            <Link href="/gallery/new">
              <ImagePlus /> Share work
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <>
            <div className="h-[60px]" />
            <MasonrySkeleton />
          </>
        }
      >
        <GalleryBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function GalleryBody({ searchParams }: { searchParams: SP }) {
  const state = parse(await searchParams);
  const viewer = await getViewer();
  const { category, q, tag, sort } = state;
  const page = await listGallery({ viewerId: viewer?.id ?? null, category, q: q || undefined, tag, sort });
  const filtering = !!(category || q || tag);

  return (
    <>
      {/* The bar over the wall: search, the categories as Peerlist's outlined pills, and the order. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-4">
        <SearchField action="/gallery" placeholder="Search the gallery" defaultValue={q} hidden={{ category }} className="max-w-[360px] basis-56" />
        <nav aria-label="Categories" className="flex min-w-0 flex-1 basis-[420px] gap-2 overflow-x-auto scrollbar-none">
          <Link href={href(state, { category: undefined })} className={chip(!category)}>
            All
          </Link>
          {GALLERY_CATEGORIES.map((c) => (
            <Link key={c} href={href(state, { category: c })} className={chip(category === c)}>
              {GALLERY_CATEGORY_LABELS[c]}
            </Link>
          ))}
        </nav>
        <TabsNav
          size="sm"
          active={sort}
          tabs={[
            { value: "trending", label: "Trending", href: href(state, { sort: undefined }) },
            { value: "new", label: "New", href: href(state, { sort: "new" }) },
            { value: "top", label: "Most liked", href: href(state, { sort: "top" }) },
          ]}
        />
      </div>
      {q || tag ? (
        <p className="pb-4 text-[14px] text-muted-foreground">
          {q ? <>Results for “{q}”</> : <>Tagged #{tag}</>} ·{" "}
          <Link href={href(state, { q: undefined, tag: undefined })} className="text-foreground hover:underline">
            Clear
          </Link>
        </p>
      ) : null}
      {page.items.length ? (
        <div className="pb-4">
          <GalleryGrid key={JSON.stringify(state)} initial={page.items} nextOffset={page.nextOffset} query={{ category, q: q || undefined, tag, sort }} />
        </div>
      ) : (
        <EmptyState
          icon={Images}
          title={filtering ? "Nothing here yet" : "The gallery is empty"}
          description={filtering ? "No work matches these filters. Try another category or search." : "Share the first piece of work with the community."}
          action={
            <Button asChild>
              <Link href={filtering ? "/gallery" : "/gallery/new"}>{filtering ? "Clear filters" : "Share work"}</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
