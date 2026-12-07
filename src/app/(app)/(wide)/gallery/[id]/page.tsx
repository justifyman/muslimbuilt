import { ArrowLeft, Bookmark, FolderKanban, Heart, Pencil, Trash2 } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CommentsSection } from "@/components/comments/comments-section";
import { LikeButton } from "@/components/gallery/like-button";
import { Masonry, MasonrySkeleton } from "@/components/gallery/masonry";
import { SaveToCollection } from "@/components/gallery/save-to-collection";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { FollowButton } from "@/components/shared/follow-button";
import { Markdown } from "@/components/shared/markdown";
import { ShareButton } from "@/components/shared/share-button";
import { TagList } from "@/components/shared/tag-list";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Media } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { deleteGalleryItem } from "@/lib/actions/gallery";
import type { CommentSort } from "@/lib/queries/comments";
import { GALLERY_CATEGORY_LABELS } from "@/lib/constants";
import { getGalleryItem, getViewerCollections, listGallery } from "@/lib/queries/gallery";
import { getProfile } from "@/lib/queries/users";
import { cn, excerpt, formatCount } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/gallery/[id]">): Promise<Metadata> {
  const { id } = await params;
  const item = await getGalleryItem(id, null);
  if (!item) return { title: "Not found" };
  return {
    title: item.title,
    description: excerpt(item.description, 160) || `${item.title} by ${item.author.displayName}`,
    openGraph: item.media.type === "video" ? undefined : { images: [item.media.url] },
  };
}

export default function GalleryItemPage({ params, searchParams }: PageProps<"/gallery/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Skeleton className="h-[70vh] rounded-md" />
          <Skeleton className="h-96 rounded-md" />
        </div>
      }
    >
      <ItemView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function MediaView({ media, title, priority }: { media: Media; title: string; priority?: boolean }) {
  if (media.type === "video") {
    return <video src={media.url} controls playsInline preload="metadata" className="w-full rounded-md bg-black" style={{ aspectRatio: `${media.width} / ${media.height}` }} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={media.url}
      alt={title}
      width={media.width}
      height={media.height}
      loading={priority ? "eager" : "lazy"}
      className="h-auto w-full rounded-md"
      style={{ backgroundColor: media.color }}
    />
  );
}

async function ItemView({ params, searchParams }: { params: PageProps<"/gallery/[id]">["params"]; searchParams: PageProps<"/gallery/[id]">["searchParams"] }) {
  const [{ id }, sp, viewer] = await Promise.all([params, searchParams, getViewer()]);
  const viewerId = viewer?.id ?? null;
  const item = await getGalleryItem(id, viewerId);
  if (!item) notFound();
  const sort: CommentSort = sp.sort === "new" || sp.sort === "old" ? sp.sort : "top";
  const isOwner = viewerId === item.authorId;
  const isAdmin = viewer?.role === "admin";

  const [author, collections, moreFromAuthor] = await Promise.all([
    getProfile(item.author.username, viewerId),
    viewerId ? getViewerCollections(viewerId, item.id) : Promise.resolve([]),
    listGallery({ viewerId, authorId: item.authorId, excludeId: item.id, sort: "top", limit: 6 }),
  ]);
  const media = [item.media, ...item.extraMedia];

  return (
    <div className="grid gap-12">
      <div>
        <Link href="/gallery" className="mb-4 flex w-fit items-center gap-2 text-[15px] font-semibold hover:underline">
          <ArrowLeft className="size-4" /> Gallery
        </Link>
        <article className="grid overflow-hidden rounded-md border bg-card lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="bg-muted/40 p-2 sm:p-3">
            <div className={cn("grid gap-3", media.length === 1 && "lg:sticky lg:top-20")}>
              {media.map((m, i) => (
                <MediaView key={m.url} media={m} title={i === 0 ? item.title : `${item.title} — image ${i + 1}`} priority={i === 0} />
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-1.5">
              <LikeButton id={item.id} liked={item.liked} count={item.likeCount} />
              <ShareButton path={`/gallery/${item.id}`} title={item.title} variant="outline" />
              {isOwner || isAdmin ? (
                <>
                  {isOwner ? (
                    <Button asChild variant="ghost" size="icon-sm" aria-label="Edit">
                      <Link href={`/gallery/${item.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                  ) : null}
                  <ConfirmAction
                    title="Delete this post?"
                    description="It will be removed from the gallery, collections and saved lists, along with its comments."
                    action={deleteGalleryItem.bind(null, item.id)}
                    successMessage="Deleted"
                    trigger={
                      <Button variant="ghost" size="icon-sm" className="rounded-md text-destructive" aria-label="Delete">
                        <Trash2 />
                      </Button>
                    }
                  />
                </>
              ) : null}
              <span className="flex-1" />
              <SaveToCollection
                itemId={item.id}
                saved={item.saved}
                signedIn={!!viewerId}
                collections={collections.map((c) => ({ id: c.id, name: c.name, isPrivate: c.isPrivate, hasItem: c.hasItem }))}
              />
            </div>

            <div>
              <Link
                href={`/gallery?category=${item.category}`}
                className="text-sm font-semibold text-muted-foreground hover:text-foreground hover:underline"
              >
                {GALLERY_CATEGORY_LABELS[item.category]}
              </Link>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">{item.title}</h1>
              {item.description ? <Markdown className="mt-3">{item.description}</Markdown> : null}
              <TagList tags={item.tags} className="mt-4" />
              {item.project ? (
                <Link
                  href={`/projects/${item.project.slug}`}
                  className="mt-4 flex w-fit items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
                >
                  <FolderKanban className="size-4 text-primary" />
                  <span>
                    Part of <span className="font-medium">{item.project.title}</span>
                  </span>
                </Link>
              ) : null}
            </div>

            <div className="flex items-center gap-3 rounded-md bg-muted/50 p-3">
              <Link href={`/u/${item.author.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                <UserAvatar user={item.author} className="size-11" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{item.author.displayName}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">
                    {author ? `${formatCount(author.followers)} followers` : `@${item.author.username}`}
                    {item.authorBio ? ` · ${item.authorBio}` : ""}
                  </span>
                </span>
              </Link>
              {viewerId && !isOwner && author ? <FollowButton userId={item.authorId} following={author.isFollowing} /> : null}
            </div>

            <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Heart className="size-3.5" /> {formatCount(item.likeCount)} likes
              </span>
              <span className="flex items-center gap-1">
                <Bookmark className="size-3.5" /> {formatCount(item.saveCount)} saves
              </span>
              <span>
                Shared <TimeAgo date={item.createdAt} />
              </span>
            </p>

            <div className="border-t pt-5">
              <CommentsSection
                targetType="gallery"
                targetId={item.id}
                ownerId={item.authorId}
                viewerId={viewerId}
                canModerate={isAdmin}
                sort={sort}
                basePath={`/gallery/${item.id}`}
              />
            </div>
          </div>
        </article>
      </div>

      {moreFromAuthor.items.length ? (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">More from {item.author.displayName}</h2>
            <Link href={`/u/${item.author.username}?tab=gallery`} className="text-sm text-muted-foreground hover:text-foreground">
              View profile →
            </Link>
          </div>
          <Masonry items={moreFromAuthor.items} maxColumns={6} showAuthor={false} />
        </section>
      ) : null}

      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">More like this</h2>
        <Suspense fallback={<MasonrySkeleton count={10} />}>
          <MoreLikeThis id={item.id} category={item.category} authorId={item.authorId} viewerId={viewerId} />
        </Suspense>
      </section>
    </div>
  );
}

async function MoreLikeThis({
  id,
  category,
  authorId,
  viewerId,
}: {
  id: string;
  category: Parameters<typeof listGallery>[0]["category"];
  authorId: string;
  viewerId: string | null;
}) {
  const { items } = await listGallery({ viewerId, category, excludeId: id, sort: "trending", limit: 30 });
  const others = items.filter((i) => i.author.id !== authorId);
  const list = others.length >= 4 ? others : items;
  if (!list.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Nothing similar yet.{" "}
        <Link href="/gallery" className="text-primary hover:underline">
          Explore the gallery
        </Link>
      </p>
    );
  }
  return <Masonry items={list.slice(0, 20)} />;
}
