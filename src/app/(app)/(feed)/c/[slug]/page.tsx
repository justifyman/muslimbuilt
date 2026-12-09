import { CalendarDays, ScrollText, ShieldCheck } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CommunityHeader } from "@/components/communities/community-header";
import { Composer } from "@/components/feed/composer";
import { Feed, FeedSkeleton } from "@/components/feed/feed";
import { EmptyState } from "@/components/shared/empty-state";
import { TabsNav } from "@/components/shared/tabs-nav";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { getCommunity } from "@/lib/queries/communities";
import { getFeed } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCommunity(slug, null);
  return c ? { title: `${c.name} (c/${c.slug})`, description: c.description } : { title: "Community not found" };
}

export default function CommunityPage({ params, searchParams }: PageProps<"/c/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-4">
          <Skeleton className="h-56 rounded-md" />
          <FeedSkeleton count={2} />
        </div>
      }
    >
      <CommunityView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CommunityView({
  params,
  searchParams,
}: {
  params: PageProps<"/c/[slug]">["params"];
  searchParams: PageProps<"/c/[slug]">["searchParams"];
}) {
  const [{ slug }, sp, viewer] = await Promise.all([params, searchParams, getViewer()]);
  const viewerId = viewer?.id ?? null;
  const tab = sp.tab === "about" ? "about" : "posts";
  const sort = sp.sort === "new" ? "new" : sp.sort === "top" ? "top" : "hot";
  // Start the feed now (by slug) instead of after the community has loaded.
  const feed = tab === "posts" ? getFeed({ feed: "popular", communitySlug: slug, sort, range: "all", viewerId }) : null;
  feed?.catch(() => {});
  const community = await getCommunity(slug, viewerId);
  if (!community) notFound();

  const isModerator = community.viewerRole === "moderator" || viewer?.role === "admin";
  const base = `/c/${community.slug}`;

  return (
    <div className="grid gap-4">
      <CommunityHeader community={community} isModerator={isModerator} />
      <TabsNav
        active={tab}
        tabs={[
          { value: "posts", label: "Posts", href: base },
          { value: "about", label: "About & rules", href: `${base}?tab=about` },
        ]}
      />

      {tab === "about" ? (
        <div className="grid gap-4">
          <section className="rounded-md border bg-card p-5">
            <h2 className="font-semibold">About</h2>
            <p className="mt-2 text-sm text-muted-foreground">{community.description}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" /> Created {formatDate(community.createdAt)}
              </span>
              {community.category ? <span className="rounded-md bg-muted px-2.5 py-0.5 text-[12px]">{community.category}</span> : null}
            </div>
          </section>
          <section className="rounded-md border bg-card p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <ScrollText className="size-4" /> Rules
            </h2>
            {community.rules.length ? (
              <ol className="mt-3 grid gap-3">
                {community.rules.map((r, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-[12px] font-semibold">{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium">{r.title}</p>
                      {r.description ? <p className="text-sm text-muted-foreground">{r.description}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">This community hasn&apos;t published rules yet.</p>
            )}
          </section>
          <section className="rounded-md border bg-card p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="size-4" /> Moderators
            </h2>
            <ul className="mt-3 grid gap-2">
              {community.moderators.map((m) => (
                <li key={m.id}>
                  <Link href={`/u/${m.username}`} className="flex items-center gap-2.5 rounded-md p-1 hover:bg-muted">
                    <UserAvatar user={m} className="size-8" />
                    <span className="text-sm">
                      <span className="font-medium">{m.displayName}</span>
                      <span className="block text-[12px] text-muted-foreground">@{m.username}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <>
          {viewer ? <Composer viewer={viewer} communitySlug={community.slug} /> : null}
          <TabsNav
            size="sm"
            active={sort}
            tabs={[
              { value: "hot", label: "Hot", href: base },
              { value: "new", label: "New", href: `${base}?sort=new` },
              { value: "top", label: "Top", href: `${base}?sort=top` },
            ]}
          />
          <Suspense fallback={<FeedSkeleton count={2} />}>
            <CommunityFeed
              feed={feed!}
              communityId={community.id}
              slug={community.slug}
              sort={sort}
              viewerId={viewerId}
              canModerate={isModerator}
            />
          </Suspense>
        </>
      )}
    </div>
  );
}

async function CommunityFeed({
  feed,
  communityId,
  slug,
  sort,
  viewerId,
  canModerate,
}: {
  feed: ReturnType<typeof getFeed>;
  communityId: string;
  slug: string;
  sort: "hot" | "new" | "top";
  viewerId: string | null;
  canModerate: boolean;
}) {
  const { posts, nextOffset } = await feed;
  return (
    <Feed
      key={sort}
      initial={posts}
      nextOffset={nextOffset}
      query={{ feed: "popular", communityId, sort, range: "all" }}
      viewerId={viewerId}
      showCommunity={false}
      canModerate={canModerate}
      empty={
        <EmptyState
          title="No posts here yet"
          description="Start the first conversation in this community."
          action={
            <Button asChild>
              <Link href={`/submit?c=${slug}`}>Create a post</Link>
            </Button>
          }
        />
      }
    />
  );
}
