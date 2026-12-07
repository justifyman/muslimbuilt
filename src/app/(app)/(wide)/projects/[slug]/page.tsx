import { ArrowLeft, ExternalLink, HandHeart, ImagePlus, Megaphone, Pencil, Trash2 } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollabCard } from "@/components/collabs/collab-card";
import { CommentsSection } from "@/components/comments/comments-section";
import { PostCard } from "@/components/feed/post-card";
import { GalleryStrip } from "@/components/gallery/gallery-strip";
import { ProjectStatusBadge } from "@/components/projects/status-badge";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { Markdown } from "@/components/shared/markdown";
import { UpvoteButton } from "@/components/directory/upvote-button";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TagList } from "@/components/shared/tag-list";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { deleteProject } from "@/lib/actions/projects";
import type { CommentSort } from "@/lib/queries/comments";
import { listCollabs } from "@/lib/queries/collabs";
import { listGallery } from "@/lib/queries/gallery";
import { getFeed } from "@/lib/queries/posts";
import { getProject } from "@/lib/queries/projects";
import { formatDate, hostname } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug, null);
  if (!p) return { title: "Project not found" };
  return { title: p.title, description: p.summary, openGraph: p.cover ? { images: [p.cover.url] } : undefined };
}

export default function ProjectPage({ params, searchParams }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6">
          <Skeleton className="h-80 rounded-md" />
          <Skeleton className="h-60 rounded-md" />
        </div>
      }
    >
      <ProjectView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ProjectView({ params, searchParams }: { params: PageProps<"/projects/[slug]">["params"]; searchParams: PageProps<"/projects/[slug]">["searchParams"] }) {
  const [{ slug }, sp, viewer] = await Promise.all([params, searchParams, getViewer()]);
  const viewerId = viewer?.id ?? null;
  const p = await getProject(slug, viewerId);
  if (!p) notFound();
  const isOwner = viewerId === p.ownerId;
  const isTeam = isOwner || p.contributors.some((c) => c.id === viewerId);
  const isAdmin = viewer?.role === "admin";
  const sort: CommentSort = sp.sort === "new" || sp.sort === "old" ? sp.sort : "top";

  const [updates, work, collabs] = await Promise.all([
    getFeed({ feed: "new", viewerId, projectId: p.id, limit: 5 }),
    listGallery({ viewerId, projectId: p.id, sort: "new", limit: 12 }),
    listCollabs({ viewerId, projectId: p.id, limit: 4 }),
  ]);
  const team = [{ ...p.owner, role: "Owner" }, ...p.contributors];

  return (
    <div className="grid gap-8">
      <Link href="/projects" className="flex w-fit items-center gap-2 text-[15px] font-semibold hover:underline">
        <ArrowLeft className="size-4" /> Projects
      </Link>

      <section className="overflow-hidden rounded-md border bg-card">
        <div className="relative aspect-[3/1] max-h-80 w-full overflow-hidden bg-muted" style={{ backgroundColor: p.cover?.color }}>
          {p.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.cover.url} alt="" className="size-full object-cover" />
          ) : null}
        </div>
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
              <ProjectStatusBadge status={p.status} />
              <Link href={`/projects?category=${encodeURIComponent(p.category)}`} className="font-medium hover:text-foreground hover:underline">
                {p.category}
              </Link>
              <span>· Updated {formatDate(p.updatedAt)}</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">{p.title}</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground sm:text-lg">{p.summary}</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex -space-x-2">
                {team.slice(0, 6).map((m) => (
                  <Link key={m.id} href={`/u/${m.username}`} title={`${m.displayName} — ${m.role}`}>
                    <UserAvatar user={m} className="size-8 ring-2 ring-card" />
                  </Link>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                by{" "}
                <Link href={`/u/${p.owner.username}`} className="font-medium text-foreground hover:underline">
                  {p.owner.displayName}
                </Link>
                {p.contributors.length ? ` and ${p.contributors.length} ${p.contributors.length === 1 ? "other" : "others"}` : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <UpvoteButton kind="project" id={p.id} upvoted={p.upvoted} count={p.upvoteCount} size="sm" className="h-10 w-auto flex-row gap-1.5 px-3.5 text-sm" />
            <SaveButton type="project" id={p.id} saved={p.saved} variant="outline" size="default" />
            <ShareButton path={`/projects/${p.slug}`} title={p.title} variant="outline" size="default" />
            {isTeam ? (
              <Button asChild variant="outline">
                <Link href={`/projects/${p.slug}/edit`}>
                  <Pencil /> Edit
                </Link>
              </Button>
            ) : null}
            {isOwner || isAdmin ? (
              <ConfirmAction
                title={`Delete ${p.title}?`}
                description="The project, its comments and saves are removed. Linked posts and gallery items stay, unlinked."
                action={deleteProject.bind(null, p.id)}
                successMessage="Project deleted"
                trigger={
                  <Button variant="ghost" size="icon" className="rounded-md text-destructive" aria-label="Delete project">
                    <Trash2 />
                  </Button>
                }
              />
            ) : null}
          </div>
        </div>
        {isTeam ? (
          <div className="flex flex-wrap gap-2 border-t bg-muted/30 px-6 py-3 sm:px-8">
            <span className="mr-1 self-center text-[13px] font-medium text-muted-foreground">Team tools:</span>
            <Button asChild size="sm" variant="secondary">
              <Link href={`/submit?type=project&project=${p.slug}`}>
                <Megaphone /> Post an update
              </Link>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <Link href={`/gallery/new?project=${p.slug}`}>
                <ImagePlus /> Add work
              </Link>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <Link href={`/collaborations/new?project=${p.slug}`}>
                <HandHeart /> Find collaborators
              </Link>
            </Button>
          </div>
        ) : null}
      </section>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 content-start gap-10">
          <section>
            <h2 className="mb-3 text-lg font-semibold tracking-tight">About</h2>
            {p.description ? <Markdown>{p.description}</Markdown> : <p className="text-sm text-muted-foreground">No description yet.</p>}
            <TagList tags={p.tags} className="mt-4" />
          </section>

          {p.images.length ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">Gallery</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.images.map((img, i) => (
                  <a
                    key={img.url}
                    href={img.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={i === 0 && p.images.length > 2 ? "col-span-2 row-span-2" : undefined}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.thumbUrl ?? img.url}
                      alt={`${p.title} — image ${i + 1}`}
                      loading="lazy"
                      className="aspect-square size-full rounded-md object-cover transition-opacity hover:opacity-90"
                      style={{ backgroundColor: img.color }}
                    />
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {work.items.length ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">Work in the gallery</h2>
              <GalleryStrip items={work.items} />
            </section>
          ) : null}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">Updates & discussion</h2>
              {isTeam ? (
                <Link href={`/submit?type=project&project=${p.slug}`} className="text-sm text-primary hover:underline">
                  Post an update
                </Link>
              ) : null}
            </div>
            {updates.posts.length ? (
              <div className="grid gap-3">
                {updates.posts.map((post) => (
                  <PostCard key={post.id} post={post} viewerId={viewerId} />
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                No community posts about this project yet.
              </p>
            )}
          </section>

          <section className="rounded-md border bg-card p-5 sm:p-7">
            <CommentsSection
              targetType="project"
              targetId={p.id}
              ownerId={p.ownerId}
              viewerId={viewerId}
              canModerate={isAdmin}
              sort={sort}
              basePath={`/projects/${p.slug}`}
            />
          </section>
        </div>

        <aside className="grid h-fit min-w-0 gap-4 lg:sticky lg:top-20">
          <div className="rounded-md border bg-card p-4">
            <p className="mb-3 text-[15px] font-bold">Team</p>
            <ul className="grid gap-3">
              {team.map((m) => (
                <li key={m.id}>
                  <Link href={`/u/${m.username}`} className="flex items-center gap-3 hover:opacity-80">
                    <UserAvatar user={m} className="size-9" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{m.displayName}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{m.role}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {p.links.length ? (
            <div className="rounded-md border bg-card p-2">
              <p className="px-2 pt-2 pb-1 text-[15px] font-bold">Links</p>
              {p.links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium">{l.label}</span>
                  <span className="ml-auto truncate text-[13px] text-muted-foreground">{hostname(l.url)}</span>
                </a>
              ))}
            </div>
          ) : null}
          {collabs.collabs.length ? (
            <div className="grid gap-2">
              <p className="px-1 text-[15px] font-bold">Looking for collaborators</p>
              {collabs.collabs.map((c) => (
                <CollabCard key={c.id} collab={c} compact />
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
