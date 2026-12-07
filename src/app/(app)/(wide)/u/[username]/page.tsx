import { FolderKanban, Images, MessagesSquare, Plus, Store } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingMini, ListingRow } from "@/components/directory/listing-card";
import { Feed } from "@/components/feed/feed";
import { PostCard } from "@/components/feed/post-card";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { Masonry, MasonrySkeleton } from "@/components/gallery/masonry";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { listGallery } from "@/lib/queries/gallery";
import { listListings } from "@/lib/queries/listings";
import { getFeed } from "@/lib/queries/posts";
import { listProjects } from "@/lib/queries/projects";
import { getProfile } from "@/lib/queries/users";

const TABS = ["overview", "projects", "gallery", "posts", "listings"] as const;
type Tab = (typeof TABS)[number];

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const p = await getProfile(decodeURIComponent(username), null);
  if (!p) return { title: "Profile not found" };
  return { title: `${p.displayName} (@${p.username})`, description: p.headline || p.bio.slice(0, 160) || undefined };
}

export default function ProfilePage({ params, searchParams }: PageProps<"/u/[username]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6">
          <Skeleton className="h-96 rounded-md" />
          <Skeleton className="h-10 w-96 rounded-md" />
        </div>
      }
    >
      <ProfileView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

async function ProfileView({ params, searchParams }: { params: PageProps<"/u/[username]">["params"]; searchParams: PageProps<"/u/[username]">["searchParams"] }) {
  const [{ username }, sp, viewer] = await Promise.all([params, searchParams, getViewer()]);
  const p = await getProfile(decodeURIComponent(username), viewer?.id ?? null);
  if (!p) notFound();
  const tab: Tab = TABS.includes(sp.tab as Tab) ? (sp.tab as Tab) : "overview";
  const base = `/u/${p.username}`;
  const count = (n: number) => <span className="ml-1 text-[13px] opacity-60 tabular-nums">{n}</span>;

  return (
    <div className="grid gap-6">
      <ProfileHeader profile={p} viewerId={viewer?.id ?? null} />
      <TabsNav
        active={tab}
        className="border-b pb-2"
        tabs={[
          { value: "overview", label: "Overview", href: base },
          { value: "projects", label: <>Projects{count(p.projectCount)}</>, href: `${base}?tab=projects` },
          { value: "gallery", label: <>Gallery{count(p.galleryCount)}</>, href: `${base}?tab=gallery` },
          { value: "posts", label: <>Posts{count(p.postCount)}</>, href: `${base}?tab=posts` },
          { value: "listings", label: <>Listings{count(p.listingCount)}</>, href: `${base}?tab=listings` },
        ]}
      />
      <Suspense key={tab} fallback={<MasonrySkeleton count={8} />}>
        {tab === "overview" ? (
          <Overview profile={p} viewerId={viewer?.id ?? null} />
        ) : tab === "projects" ? (
          <ProjectsTab profile={p} viewerId={viewer?.id ?? null} />
        ) : tab === "gallery" ? (
          <GalleryTab profile={p} viewerId={viewer?.id ?? null} />
        ) : tab === "posts" ? (
          <PostsTab profile={p} viewerId={viewer?.id ?? null} />
        ) : (
          <ListingsTab profile={p} viewerId={viewer?.id ?? null} />
        )}
      </Suspense>
    </div>
  );
}

function SectionHead({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <Link href={href} className="text-sm text-muted-foreground hover:text-foreground">
        {more} →
      </Link>
    </div>
  );
}

async function Overview({ profile: p, viewerId }: { profile: Profile; viewerId: string | null }) {
  const isSelf = viewerId === p.id;
  const [projects, gallery, posts, listings] = await Promise.all([
    listProjects({ viewerId, userId: p.id, sort: "updated", limit: 3 }),
    listGallery({ viewerId, authorId: p.id, sort: "top", limit: 10 }),
    getFeed({ feed: "new", viewerId, authorId: p.id, limit: 3 }),
    listListings({ viewerId, ownerId: p.id, sort: "popular", limit: 3 }),
  ]);
  const base = `/u/${p.username}`;
  const empty = !projects.projects.length && !gallery.items.length && !posts.posts.length && !listings.listings.length;
  if (empty) {
    return (
      <EmptyState
        icon={Images}
        title={isSelf ? "Your profile is a blank canvas" : `${p.displayName} hasn't shared anything yet`}
        description={isSelf ? "Share work in the gallery, start a project or add yourself to the directory." : "Follow them to see their work when they post."}
        action={
          isSelf ? (
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/gallery/new">Share work</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/projects/new">Start a project</Link>
              </Button>
            </div>
          ) : undefined
        }
      />
    );
  }
  return (
    <div className="grid gap-10">
      {gallery.items.length ? (
        <section>
          <SectionHead title="Work" href={`${base}?tab=gallery`} more="All work" />
          <Masonry items={gallery.items} showAuthor={false} />
        </section>
      ) : null}
      {projects.projects.length ? (
        <section>
          <SectionHead title="Projects" href={`${base}?tab=projects`} more="All projects" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.projects.map((pr) => (
              <ProjectCard key={pr.id} project={pr} />
            ))}
          </div>
        </section>
      ) : null}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        {posts.posts.length ? (
          <section className="min-w-0">
            <SectionHead title="Recent posts" href={`${base}?tab=posts`} more="All posts" />
            <div className="grid gap-3">
              {posts.posts.map((post) => (
                <PostCard key={post.id} post={post} viewerId={viewerId} />
              ))}
            </div>
          </section>
        ) : (
          <div />
        )}
        {listings.listings.length ? (
          <section className="min-w-0">
            <SectionHead title="In the directory" href={`${base}?tab=listings`} more="All listings" />
            <div className="grid gap-0.5 rounded-md border bg-card p-1.5">
              {listings.listings.map((l) => (
                <ListingMini key={l.id} listing={l} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

async function ProjectsTab({ profile: p, viewerId }: { profile: Profile; viewerId: string | null }) {
  const { projects } = await listProjects({ viewerId, userId: p.id, sort: "updated", limit: 60 });
  const isSelf = viewerId === p.id;
  if (!projects.length) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No projects yet"
        description={isSelf ? "Document something you're making — invite collaborators and track its progress." : `${p.displayName} hasn't started or joined a project yet.`}
        action={
          isSelf ? (
            <Button asChild>
              <Link href="/projects/new">
                <Plus /> Start a project
              </Link>
            </Button>
          ) : undefined
        }
      />
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((pr) => (
        <ProjectCard key={pr.id} project={pr} />
      ))}
    </div>
  );
}

async function GalleryTab({ profile: p, viewerId }: { profile: Profile; viewerId: string | null }) {
  const page = await listGallery({ viewerId, authorId: p.id, sort: "new" });
  const isSelf = viewerId === p.id;
  if (!page.items.length) {
    return (
      <EmptyState
        icon={Images}
        title="No work shared yet"
        description={isSelf ? "Your gallery is where people discover what you make." : `${p.displayName} hasn't shared work in the gallery yet.`}
        action={
          isSelf ? (
            <Button asChild>
              <Link href="/gallery/new">Share work</Link>
            </Button>
          ) : undefined
        }
      />
    );
  }
  return <GalleryGrid initial={page.items} nextOffset={page.nextOffset} query={{ authorId: p.id, sort: "new" }} showAuthor={false} />;
}

async function PostsTab({ profile: p, viewerId }: { profile: Profile; viewerId: string | null }) {
  const { posts, nextOffset } = await getFeed({ feed: "new", viewerId, authorId: p.id });
  return (
    <div className="max-w-3xl">
      <Feed
        initial={posts}
        nextOffset={nextOffset}
        query={{ feed: "new", authorId: p.id }}
        viewerId={viewerId}
        empty={<EmptyState icon={MessagesSquare} title="No posts yet" description={`${p.displayName} hasn't posted in any community yet.`} />}
      />
    </div>
  );
}

async function ListingsTab({ profile: p, viewerId }: { profile: Profile; viewerId: string | null }) {
  const { listings } = await listListings({ viewerId, ownerId: p.id, sort: "popular", limit: 60 });
  const isSelf = viewerId === p.id;
  if (!listings.length) {
    return (
      <EmptyState
        icon={Store}
        title="Not in the directory yet"
        description={isSelf ? "List yourself, your studio or your product so people can find you." : `${p.displayName} hasn't added any directory listings.`}
        action={
          isSelf ? (
            <Button asChild>
              <Link href="/directory/submit">Submit a listing</Link>
            </Button>
          ) : undefined
        }
      />
    );
  }
  return (
    <div className="grid max-w-4xl gap-1">
      {listings.map((l) => (
        <ListingRow key={l.id} listing={l} />
      ))}
    </div>
  );
}
