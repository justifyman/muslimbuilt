import { Bookmark, FolderHeart } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CollabCard } from "@/components/collabs/collab-card";
import { ListingRow } from "@/components/directory/listing-card";
import { PostCard } from "@/components/feed/post-card";
import { CollectionTile } from "@/components/gallery/collection-tile";
import { Masonry, MasonrySkeleton } from "@/components/gallery/masonry";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { requireViewer } from "@/lib/auth";
import { getViewerCollections } from "@/lib/queries/gallery";
import {
  getSavedCollabs,
  getSavedCounts,
  getSavedGallery,
  getSavedListings,
  getSavedOpportunities,
  getSavedPosts,
  getSavedProjects,
} from "@/lib/queries/saved";

export const metadata: Metadata = { title: "Saved" };

const TABS = ["gallery", "collections", "posts", "directory", "projects", "opportunities", "collaborations"] as const;
type Tab = (typeof TABS)[number];
const LABELS: Record<Tab, string> = {
  gallery: "Gallery",
  collections: "Collections",
  posts: "Posts",
  directory: "Directory",
  projects: "Projects",
  opportunities: "Opportunities",
  collaborations: "Collaborations",
};

export default function SavedPage({ searchParams }: PageProps<"/saved">) {
  return (
    <div className="grid grid-cols-1 gap-2">
      <PageHeader title="Saved" description="Everything you've bookmarked, in one place. Only you can see this page." className="mb-2" />
      <Suspense fallback={<MasonrySkeleton count={10} />}>
        <SavedBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SavedBody({ searchParams }: { searchParams: PageProps<"/saved">["searchParams"] }) {
  const [sp, viewer] = await Promise.all([searchParams, requireViewer("/saved")]);
  const tab: Tab = TABS.includes(sp.tab as Tab) ? (sp.tab as Tab) : "gallery";
  const [counts, collections] = await Promise.all([getSavedCounts(viewer.id), getViewerCollections(viewer.id)]);
  const n: Record<Tab, number> = {
    gallery: counts.gallery ?? 0,
    collections: collections.length,
    posts: counts.post ?? 0,
    directory: counts.listing ?? 0,
    projects: counts.project ?? 0,
    opportunities: counts.opportunity ?? 0,
    collaborations: counts.collaboration ?? 0,
  };

  return (
    <>
      <TabsNav
        active={tab}
        className="mb-4 border-b pb-2"
        tabs={TABS.map((t) => ({
          value: t,
          label: (
            <>
              {LABELS[t]}
              <span className="ml-1 text-[13px] opacity-60 tabular-nums">{n[t]}</span>
            </>
          ),
          href: t === "gallery" ? "/saved" : `/saved?tab=${t}`,
        }))}
      />
      <Suspense key={tab} fallback={<MasonrySkeleton count={8} />}>
        <TabBody tab={tab} userId={viewer.id} collections={collections} />
      </Suspense>
    </>
  );
}

function Empty({ what, href, cta }: { what: string; href: string; cta: string }) {
  return (
    <EmptyState
      icon={Bookmark}
      title={`No saved ${what} yet`}
      description="Tap Save on anything you want to come back to."
      action={
        <Button asChild variant="outline">
          <Link href={href}>{cta}</Link>
        </Button>
      }
    />
  );
}

async function TabBody({ tab, userId, collections }: { tab: Tab; userId: string; collections: Awaited<ReturnType<typeof getViewerCollections>> }) {
  switch (tab) {
    case "gallery": {
      const items = await getSavedGallery(userId);
      return items.length ? <Masonry items={items} /> : <Empty what="work" href="/gallery" cta="Browse the gallery" />;
    }
    case "collections":
      return collections.length ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {collections.map((c) => (
            <CollectionTile key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderHeart}
          title="No collections yet"
          description="Group gallery work into collections: open any post, then use the folder button next to Save."
          action={
            <Button asChild variant="outline">
              <Link href="/gallery">Browse the gallery</Link>
            </Button>
          }
        />
      );
    case "posts": {
      const posts = await getSavedPosts(userId);
      return posts.length ? (
        <div className="grid max-w-3xl gap-3">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} viewerId={userId} />
          ))}
        </div>
      ) : (
        <Empty what="posts" href="/" cta="Go to your feed" />
      );
    }
    case "directory": {
      const listings = await getSavedListings(userId);
      return listings.length ? (
        <div className="grid max-w-4xl gap-1">
          {listings.map((l) => (
            <ListingRow key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        <Empty what="listings" href="/directory" cta="Explore the directory" />
      );
    }
    case "projects": {
      const projects = await getSavedProjects(userId);
      return projects.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <Empty what="projects" href="/projects" cta="Browse projects" />
      );
    }
    case "opportunities": {
      const opps = await getSavedOpportunities(userId);
      return opps.length ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {opps.map((o) => (
            <OpportunityCard key={o.id} opp={o} />
          ))}
        </div>
      ) : (
        <Empty what="opportunities" href="/opportunities" cta="Find opportunities" />
      );
    }
    case "collaborations": {
      const collabs = await getSavedCollabs(userId);
      return collabs.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {collabs.map((c) => (
            <CollabCard key={c.id} collab={c} />
          ))}
        </div>
      ) : (
        <Empty what="collaborations" href="/collaborations" cta="Browse collaborations" />
      );
    }
  }
}
