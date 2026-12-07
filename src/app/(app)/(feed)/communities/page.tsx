import { Plus, Search, Users } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CommunityCard } from "@/components/communities/community-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { listCommunities } from "@/lib/queries/communities";

export const metadata: Metadata = { title: "Communities" };

export default function CommunitiesPage({ searchParams }: PageProps<"/communities">) {
  return (
    <>
      <PageHeader
        title="Communities"
        description="Spaces for every creative field — join the ones that inspire you, or start your own."
        actions={
          <Button asChild>
            <Link href="/communities/new">
              <Plus /> New community
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-md" />
            ))}
          </div>
        }
      >
        <CommunityList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CommunityList({ searchParams }: { searchParams: PageProps<"/communities">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const view = sp.view === "joined" ? "joined" : sp.sort === "new" ? "new" : sp.sort === "active" ? "active" : "popular";
  const viewer = await getViewer();
  const list = await listCommunities({
    viewerId: viewer?.id ?? null,
    q: q || undefined,
    sort: view === "joined" ? "popular" : view,
    joinedOnly: view === "joined",
  });
  const tabs = [
    { value: "popular", label: "Popular", href: "/communities" },
    { value: "active", label: "Most active", href: "/communities?sort=active" },
    { value: "new", label: "New", href: "/communities?sort=new" },
    ...(viewer ? [{ value: "joined", label: "Joined", href: "/communities?view=joined" }] : []),
  ];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsNav active={view} tabs={tabs} />
        <form className="relative w-full sm:w-64" action="/communities">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Find a community"
            className="h-10 pl-10"
          />
        </form>
      </div>
      {list.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((c) => (
            <CommunityCard key={c.id} community={c} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={q ? `No communities match “${q}”` : view === "joined" ? "You haven't joined any communities yet" : "No communities yet"}
          description={q ? "Try a different search — or start this community yourself." : "Communities are where conversations happen."}
          action={
            <Button asChild>
              <Link href={q ? `/communities/new?name=${encodeURIComponent(q)}` : "/communities"}>{q ? "Create it" : "Browse all"}</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
