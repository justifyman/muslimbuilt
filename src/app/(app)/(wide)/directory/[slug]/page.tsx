import { ArrowLeft, ExternalLink, MapPin, Pencil, Trash2 } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FeatureToggle } from "@/components/directory/feature-toggle";
import { FeaturedBadge, ListingMini } from "@/components/directory/listing-card";
import { ListingLogo } from "@/components/directory/listing-logo";
import { UpvoteButton } from "@/components/directory/upvote-button";
import { GalleryStrip } from "@/components/gallery/gallery-strip";
import { ProjectCard } from "@/components/projects/project-card";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { FollowButton } from "@/components/shared/follow-button";
import { Markdown } from "@/components/shared/markdown";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { SocialLinks } from "@/components/shared/social-links";
import { TagList } from "@/components/shared/tag-list";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { deleteListing, setListingFeatured } from "@/lib/actions/listings";
import { getViewer } from "@/lib/auth";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import { listGallery } from "@/lib/queries/gallery";
import { getListing, listListings } from "@/lib/queries/listings";
import { listProjects } from "@/lib/queries/projects";
import { getProfile } from "@/lib/queries/users";
import { cn, formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/directory/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = await getListing(slug, null);
  return l
    ? { title: `${l.name} — ${LISTING_CATEGORY_META[l.category].label}`, description: l.tagline, openGraph: l.cover ? { images: [l.cover.url] } : undefined }
    : { title: "Listing not found" };
}

export default function ListingPage({ params }: PageProps<"/directory/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6">
          <Skeleton className="h-64 rounded-md" />
          <Skeleton className="h-40 rounded-md" />
        </div>
      }
    >
      <ListingView params={params} />
    </Suspense>
  );
}

async function ListingView({ params }: { params: PageProps<"/directory/[slug]">["params"] }) {
  const [{ slug }, viewer] = await Promise.all([params, getViewer()]);
  const viewerId = viewer?.id ?? null;
  const l = await getListing(slug, viewerId);
  if (!l) notFound();
  const meta = LISTING_CATEGORY_META[l.category];
  const isOwner = viewerId === l.ownerId;
  const isAdmin = viewer?.role === "admin";

  const [owner, work, projects, similar] = await Promise.all([
    getProfile(l.owner.username, viewerId),
    listGallery({ viewerId, authorId: l.ownerId, sort: "top", limit: 6 }),
    listProjects({ viewerId, userId: l.ownerId, sort: "updated", limit: 2 }),
    listListings({ viewerId, category: l.category, sort: "popular", limit: 4 }),
  ]);
  const others = similar.listings.filter((x) => x.id !== l.id).slice(0, 3);

  return (
    <div className="grid gap-8">
      <Link href="/directory" className="flex w-fit items-center gap-2 text-[15px] font-semibold hover:underline">
        <ArrowLeft className="size-4" /> Directory
      </Link>

      <section className="overflow-hidden rounded-md border bg-card">
        <div className="relative aspect-[3/1] max-h-72 w-full overflow-hidden bg-muted sm:aspect-[4/1]" style={{ backgroundColor: l.cover?.color }}>
          {l.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={l.cover.url} alt="" className="size-full object-cover" />
          ) : null}
        </div>
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto]">
          <div className="flex gap-5">
            <ListingLogo listing={l} className="relative z-10 -mt-16 size-24 rounded-md border-4 border-background text-3xl sm:-mt-20 sm:size-28" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{l.name}</h1>
                {l.featured ? <FeaturedBadge /> : null}
              </div>
              <p className="mt-1 text-muted-foreground sm:text-lg">{l.tagline}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <Link href={`/directory?category=${l.category}`} className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-medium", meta.className)}>
                  <meta.icon className="size-3.5" /> {meta.label}
                </Link>
                {l.location ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" /> {l.location}
                  </span>
                ) : null}
                <span>Listed {formatDate(l.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-2 lg:justify-end">
            {l.website ? (
              <Button asChild size="lg" className="h-16 rounded-md px-6">
                <a href={l.website} target="_blank" rel="noopener noreferrer nofollow">
                  Visit <ExternalLink />
                </a>
              </Button>
            ) : null}
            <UpvoteButton id={l.id} upvoted={l.upvoted} count={l.upvoteCount} size="lg" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1 border-t px-4 py-2 sm:px-6">
          <SaveButton type="listing" id={l.id} saved={l.saved} />
          <ShareButton path={`/directory/${l.slug}`} title={l.name} />
          <span className="flex-1" />
          {isAdmin ? <FeatureToggle featured={l.featured} action={setListingFeatured.bind(null, l.id)} /> : null}
          {isOwner || isAdmin ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/directory/${l.slug}/edit`}>
                  <Pencil /> Edit
                </Link>
              </Button>
              <ConfirmAction
                title={`Delete ${l.name}?`}
                description="This removes the listing from the directory permanently."
                action={deleteListing.bind(null, l.id)}
                successMessage="Listing deleted"
                trigger={
                  <Button variant="ghost" size="sm" className="text-destructive">
                    <Trash2 /> Delete
                  </Button>
                }
              />
            </>
          ) : null}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="grid min-w-0 gap-8">
          <section>
            <h2 className="mb-3 text-lg font-semibold tracking-tight">About</h2>
            {l.description ? <Markdown>{l.description}</Markdown> : <p className="text-sm text-muted-foreground">No description yet.</p>}
            <TagList tags={l.tags} className="mt-4" />
            <SocialLinks website={l.website} links={l.links} className="mt-4" />
          </section>

          {work.items.length ? (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">Work in the gallery</h2>
                <Link href={`/u/${l.owner.username}?tab=gallery`} className="text-sm text-muted-foreground hover:text-foreground">
                  See all →
                </Link>
              </div>
              <GalleryStrip items={work.items} />
            </section>
          ) : null}

          {projects.projects.length ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">Projects</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {projects.projects.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="grid h-fit min-w-0 gap-4">
          {owner ? (
            <div className="rounded-md border bg-card p-4">
              <p className="mb-3 text-[15px] font-bold">Listed by</p>
              <Link href={`/u/${owner.username}`} className="flex items-center gap-3">
                <UserAvatar user={owner} className="size-11" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{owner.displayName}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{owner.headline || `@${owner.username}`}</span>
                </span>
              </Link>
              {viewerId && viewerId !== owner.id ? <FollowButton userId={owner.id} following={owner.isFollowing} className="mt-3 w-full" /> : null}
            </div>
          ) : null}
          {others.length ? (
            <div className="rounded-md border bg-card p-2">
              <p className="px-3 pt-2 text-[15px] font-bold">More {meta.plural.toLowerCase()}</p>
              {others.map((o) => (
                <ListingMini key={o.id} listing={o} />
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
