import { ImagePlus, Images, Search } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { MasonrySkeleton } from "@/components/gallery/masonry";
import { EmptyState } from "@/components/shared/empty-state";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gallery</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Work from the community — tap anything to see the story behind it.</p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <form action="/gallery" className="relative flex-1 sm:w-72 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Suspense fallback={<SearchInput />}>
              <SearchField searchParams={searchParams} />
            </Suspense>
          </form>
          <Button asChild className="h-10 rounded-md px-4">
            <Link href="/gallery/new">
              <ImagePlus /> Share work
            </Link>
          </Button>
        </div>
      </div>
      <Suspense
        fallback={
          <>
            <div className="h-9" />
            <MasonrySkeleton />
          </>
        }
      >
        <GalleryBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function SearchInput({ defaultValue }: { defaultValue?: string }) {
  return (
    <Input name="q" defaultValue={defaultValue} placeholder="Search the gallery" aria-label="Search the gallery" className="h-10 pl-10" />
  );
}

async function SearchField({ searchParams }: { searchParams: SP }) {
  const { q } = parse(await searchParams);
  return <SearchInput key={q} defaultValue={q} />;
}

async function GalleryBody({ searchParams }: { searchParams: SP }) {
  const state = parse(await searchParams);
  const viewer = await getViewer();
  const { category, q, tag, sort } = state;
  const page = await listGallery({ viewerId: viewer?.id ?? null, category, q: q || undefined, tag, sort });
  const filtering = !!(category || q || tag);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="-mx-1 flex min-w-0 max-w-full gap-2 overflow-x-auto px-1 pb-1 scrollbar-none" aria-label="Categories">
          <Link
            href={href(state, { category: undefined })}
            className={chip(!category)}
          >
            All
          </Link>
          {GALLERY_CATEGORIES.map((c) => (
            <Link
              key={c}
              href={href(state, { category: c })}
              className={chip(category === c)}
            >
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
        <p className="-mt-1 text-sm text-muted-foreground">
          {q ? <>Results for “{q}”</> : <>Tagged #{tag}</>} ·{" "}
          <Link href={href(state, { q: undefined, tag: undefined })} className="text-primary hover:underline">
            clear
          </Link>
        </p>
      ) : null}
      {page.items.length ? (
        <GalleryGrid key={JSON.stringify(state)} initial={page.items} nextOffset={page.nextOffset} query={{ category, q: q || undefined, tag, sort }} />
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
