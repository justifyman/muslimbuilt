import { FolderHeart, Lock } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionManager } from "@/components/gallery/collection-manager";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { MasonrySkeleton } from "@/components/gallery/masonry";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { getCollection, listGallery } from "@/lib/queries/gallery";

export const metadata: Metadata = { title: "Collection" };

export default function CollectionPage({ params }: PageProps<"/collections/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6">
          <Skeleton className="h-20 w-80 rounded-md" />
          <MasonrySkeleton />
        </div>
      }
    >
      <CollectionView params={params} />
    </Suspense>
  );
}

async function CollectionView({ params }: { params: PageProps<"/collections/[id]">["params"] }) {
  const [{ id }, viewer] = await Promise.all([params, getViewer()]);
  const c = await getCollection(id);
  const isOwner = !!viewer && viewer.id === c?.userId;
  // Private collections are invisible to everyone but their owner.
  if (!c || (c.isPrivate && !isOwner)) notFound();
  const page = await listGallery({ viewerId: viewer?.id ?? null, collectionId: c.id, sort: "new" });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[14px] font-bold">
            <FolderHeart className="size-3.5" /> Collection {c.isPrivate ? <><Lock className="ml-1 size-3" /> Private</> : null}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">{c.name}</h1>
          {c.description ? <p className="mt-1 max-w-2xl text-muted-foreground">{c.description}</p> : null}
          <Link href={`/u/${c.owner.username}`} className="mt-3 flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <UserAvatar user={c.owner} className="size-6 text-[9px]" />
            Curated by <span className="font-medium text-foreground">{c.owner.displayName}</span>
          </Link>
        </div>
        {isOwner ? <CollectionManager collection={{ id: c.id, name: c.name, description: c.description, isPrivate: c.isPrivate }} /> : null}
      </div>
      <Suspense fallback={<MasonrySkeleton />}>
        {page.items.length ? (
          <GalleryGrid initial={page.items} nextOffset={page.nextOffset} query={{ collectionId: c.id, sort: "new" }} />
        ) : (
          <EmptyState
            icon={FolderHeart}
            title="This collection is empty"
            description={isOwner ? "Use the folder button next to Save on any gallery post to add it here." : "Nothing has been added yet."}
            action={
              isOwner ? (
                <Button asChild>
                  <Link href="/gallery">Browse the gallery</Link>
                </Button>
              ) : undefined
            }
          />
        )}
      </Suspense>
    </div>
  );
}
