import { ArrowRight } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CollabCard } from "@/components/collabs/collab-card";
import { CommunityCard } from "@/components/communities/community-card";
import { ListingFeatureCard } from "@/components/directory/listing-card";
import { Masonry, MasonrySkeleton } from "@/components/gallery/masonry";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { CreatorCard } from "@/components/profile/creator-card";
import { ProjectCard } from "@/components/projects/project-card";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { listCollabs } from "@/lib/queries/collabs";
import { listCommunities } from "@/lib/queries/communities";
import { listGallery } from "@/lib/queries/gallery";
import { listListings } from "@/lib/queries/listings";
import { getClosingSoon } from "@/lib/queries/opportunities";
import { getOwnProfile, suggestCreators } from "@/lib/queries/users";
import { listProjects } from "@/lib/queries/projects";

export const metadata: Metadata = {
  title: "Discover",
  description: "The best of bayin: featured studios, trending work, projects, communities, creators and opportunities.",
};

export default function DiscoverPage() {
  return (
    <div className="grid grid-cols-1 gap-10">
      <PageHeader
        className="mb-0"
        title="Discover"
        description="Featured studios, trending work, projects looking for help, and opportunities closing soon."
      />
      <Suspense fallback={<DiscoverSkeleton />}>
        <DiscoverBody />
      </Suspense>
    </div>
  );
}

function DiscoverSkeleton() {
  return (
    <div className="grid gap-12">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-md" />
        ))}
      </div>
      <MasonrySkeleton count={10} />
    </div>
  );
}

function Head({ title, sub, href }: { title: string; sub?: string; href?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {sub ? <p className="mt-0.5 text-[15px] text-muted-foreground">{sub}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-primary hover:underline">
          See all <ArrowRight className="size-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

async function DiscoverBody() {
  const viewer = await getViewer();
  const viewerId = viewer?.id ?? null;
  const me = viewerId ? await getOwnProfile(viewerId) : null;
  const [featured, gallery, projects, communities, creators, closing, collabs] = await Promise.all([
    listListings({ viewerId, sort: "featured", limit: 4 }),
    listGallery({ viewerId, sort: "trending", limit: 15 }),
    listProjects({ viewerId, sort: "popular", limit: 3 }),
    listCommunities({ viewerId, sort: "active", limit: 6 }),
    suggestCreators(viewerId, { interests: me?.interests, limit: 4 }),
    getClosingSoon(4, viewerId),
    listCollabs({ viewerId, limit: 4 }),
  ]);

  return (
    <div className="grid grid-cols-1 gap-14">
      {featured.listings.length ? (
        <section>
          <Head title="Featured in the directory" sub="Studios, creators and products curated by the bayin team." href="/directory" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.listings.map((l) => (
              <ListingFeatureCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      ) : null}

      {gallery.items.length ? (
        <section>
          <Head title="Trending in the gallery" href="/gallery" />
          <Masonry items={gallery.items} />
        </section>
      ) : null}

      {creators.length ? (
        <section>
          <Head title={me?.interests.length ? "Creators you might like" : "Creators to follow"} sub={me?.interests.length ? "Based on your interests." : undefined} />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {creators.map((c) => (
              <CreatorCard key={c.id} creator={c} signedIn={!!viewerId} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-12 lg:grid-cols-2">
        {closing.length ? (
          <section className="min-w-0">
            <Head title="Closing soon" sub="Grants, competitions and roles with upcoming deadlines." href="/opportunities" />
            <div className="grid gap-3">
              {closing.map((o) => (
                <OpportunityCard key={o.id} opp={o} />
              ))}
            </div>
          </section>
        ) : null}
        {collabs.collabs.length ? (
          <section className="min-w-0">
            <Head title="Looking for collaborators" href="/collaborations" />
            <div className="grid gap-3">
              {collabs.collabs.map((c) => (
                <CollabCard key={c.id} collab={c} compact />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {projects.projects.length ? (
        <section>
          <Head title="Popular projects" href="/projects?sort=popular" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      ) : null}

      {communities.length ? (
        <section>
          <Head title="Active communities" href="/communities" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {communities.map((c) => (
              <CommunityCard key={c.id} community={c} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
