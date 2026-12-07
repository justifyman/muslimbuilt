import { Hash, Search } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CollabCard } from "@/components/collabs/collab-card";
import { CommunityCard } from "@/components/communities/community-card";
import { ListingRow } from "@/components/directory/listing-card";
import { PostCard } from "@/components/feed/post-card";
import { Masonry, MasonrySkeleton } from "@/components/gallery/masonry";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { FollowButton } from "@/components/shared/follow-button";
import { TabsNav } from "@/components/shared/tabs-nav";
import { UserAvatar } from "@/components/shared/user-avatar";
import { getViewer } from "@/lib/auth";
import { SEARCH_TYPES, searchAll, type SearchType } from "@/lib/queries/search";

export const metadata: Metadata = { title: "Search" };

const LABELS: Record<SearchType, string> = {
  all: "All",
  posts: "Posts",
  gallery: "Gallery",
  directory: "Directory",
  projects: "Projects",
  people: "People",
  communities: "Communities",
  opportunities: "Opportunities",
  collaborations: "Collaborations",
};

type SP = PageProps<"/search">["searchParams"];

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <Suspense fallback={<MasonrySkeleton count={8} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function Section({ title, href, children, show }: { title: string; href?: string; children: React.ReactNode; show: boolean }) {
  if (!show) return null;
  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {href ? (
          <Link href={href} className="text-sm text-muted-foreground hover:text-foreground">
            See all →
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const raw = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const type: SearchType = SEARCH_TYPES.includes(sp.type as SearchType) ? (sp.type as SearchType) : "all";
  const viewer = await getViewer();
  const viewerId = viewer?.id ?? null;
  const link = (t: SearchType) => `/search?q=${encodeURIComponent(raw)}${t === "all" ? "" : `&type=${t}`}`;

  const header = (
    <form action="/search" className="relative">
      {type !== "all" ? <input type="hidden" name="type" value={type} /> : null}
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
      <input
        key={raw}
        name="q"
        defaultValue={raw}
        autoFocus={!raw}
        placeholder="Search posts, work, people, studios, projects… or #tag"
        aria-label="Search bayin"
        className="h-12 w-full rounded-md border bg-card pr-4 pl-12 text-base outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
      />
    </form>
  );

  if (raw.replace(/^#/, "").length < 2) {
    return (
      <>
        {header}
        <EmptyState icon={Search} title="Search all of bayin" description="Find posts, gallery work, directory listings, projects, people, communities, opportunities and collaborations. Start with # to search tags, e.g. #calligraphy." />
      </>
    );
  }

  const r = await searchAll(raw, viewerId, type);
  const counts: Record<Exclude<SearchType, "all">, number> = {
    posts: r.posts.length,
    gallery: r.gallery.length,
    directory: r.directory.length,
    projects: r.projects.length,
    people: r.people.length,
    communities: r.communities.length,
    opportunities: r.opportunities.length,
    collaborations: r.collabs.length,
  };
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  // Tag searches cover tagged content types only.
  const types = SEARCH_TYPES.filter((t) => !r.isTag || ["all", "posts", "gallery", "directory", "projects"].includes(t));
  const all = type === "all";
  const show = (t: Exclude<SearchType, "all">) => (all || type === t) && counts[t] > 0;
  const more = (t: Exclude<SearchType, "all">) => (all ? link(t) : undefined);

  return (
    <>
      {header}
      <div>
        <p className="mb-3 flex items-center gap-1.5 text-sm text-muted-foreground">
          {r.isTag ? <Hash className="size-4" /> : null}
          {total ? `${total}${all ? "+" : ""} results for` : "No results for"} <span className="font-medium text-foreground">{r.isTag ? r.term : `“${r.term}”`}</span>
        </p>
        <TabsNav
          active={type}
          className="border-b pb-2"
          tabs={types.map((t) => ({ value: t, label: LABELS[t], href: link(t) }))}
        />
      </div>
      {total === 0 ? (
        <EmptyState icon={Search} title="Nothing found" description={r.isTag ? "No content uses this tag yet." : "Try fewer or different words, or search a tag with #."} />
      ) : (
        <div className="grid grid-cols-1 gap-10">
          <Section title="People" href={more("people")} show={show("people")}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {r.people.map((u) => (
                <div key={u.id} className="flex items-center gap-3 rounded-md border bg-card p-3">
                  <Link href={`/u/${u.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <UserAvatar user={u} className="size-11" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{u.displayName}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{u.headline || `@${u.username}`}</span>
                    </span>
                  </Link>
                  {viewerId && viewerId !== u.id ? <FollowButton userId={u.id} following={u.isFollowing} /> : null}
                </div>
              ))}
            </div>
          </Section>
          <Section title="Gallery" href={more("gallery")} show={show("gallery")}>
            <Masonry items={r.gallery} maxColumns={all ? 4 : 5} />
          </Section>
          <Section title="Posts" href={more("posts")} show={show("posts")}>
            <div className="grid max-w-3xl gap-3">
              {r.posts.map((p) => (
                <PostCard key={p.id} post={p} viewerId={viewerId} />
              ))}
            </div>
          </Section>
          <Section title="Directory" href={more("directory")} show={show("directory")}>
            <div className="grid max-w-4xl gap-1">
              {r.directory.map((l) => (
                <ListingRow key={l.id} listing={l} />
              ))}
            </div>
          </Section>
          <Section title="Projects" href={more("projects")} show={show("projects")}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {r.projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </Section>
          <Section title="Communities" href={more("communities")} show={show("communities")}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {r.communities.map((c) => (
                <CommunityCard key={c.id} community={c} />
              ))}
            </div>
          </Section>
          <Section title="Opportunities" href={more("opportunities")} show={show("opportunities")}>
            <div className="grid gap-3 lg:grid-cols-2">
              {r.opportunities.map((o) => (
                <OpportunityCard key={o.id} opp={o} />
              ))}
            </div>
          </Section>
          <Section title="Collaborations" href={more("collaborations")} show={show("collaborations")}>
            <div className="grid gap-4 md:grid-cols-2">
              {r.collabs.map((c) => (
                <CollabCard key={c.id} collab={c} />
              ))}
            </div>
          </Section>
          {!all && counts[type as Exclude<SearchType, "all">] === 0 ? (
            <EmptyState icon={Search} title={`No ${LABELS[type].toLowerCase()} found`} description="Try another tab or a different search." />
          ) : null}
        </div>
      )}
    </>
  );
}
