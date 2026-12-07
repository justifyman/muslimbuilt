import { Globe2, Plus, Search, Sparkles } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { EmptyState } from "@/components/shared/empty-state";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { OPPORTUNITY_TYPES, type OpportunityType } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { OPPORTUNITY_TYPE_META } from "@/lib/constants";
import { listOpportunities } from "@/lib/queries/opportunities";

export const metadata: Metadata = {
  title: "Opportunities",
  description: "Competitions, hackathons, grants, scholarships, jobs, internships, exhibitions, mentorship and funding for Muslim creatives.",
};

type SP = PageProps<"/opportunities">["searchParams"];
const PER_PAGE = 20;

function parse(sp: Awaited<SP>) {
  return {
    type: OPPORTUNITY_TYPES.includes(sp.type as OpportunityType) ? (sp.type as OpportunityType) : undefined,
    q: typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "",
    remote: sp.remote === "1",
    expired: sp.expired === "1",
    sort: sp.sort === "new" ? ("new" as const) : ("deadline" as const),
    page: Math.min(Math.max(Number(sp.page) || 1, 1), 20),
  };
}
type State = ReturnType<typeof parse>;

function href(s: State, patch: Partial<Record<"type" | "q" | "remote" | "expired" | "sort" | "page", string | undefined>>) {
  const merged: Record<string, string | undefined> = {
    type: s.type,
    q: s.q || undefined,
    remote: s.remote ? "1" : undefined,
    expired: s.expired ? "1" : undefined,
    sort: s.sort === "deadline" ? undefined : s.sort,
    ...patch,
  };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const str = p.toString();
  return str ? `/opportunities?${str}` : "/opportunities";
}

export default function OpportunitiesPage({ searchParams }: PageProps<"/opportunities">) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Opportunities</h1>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            Competitions, grants, scholarships, jobs, residencies and more — sorted by what closes soonest.
          </p>
        </div>
        <Button asChild className="h-10 rounded-md px-4">
          <Link href="/opportunities/new">
            <Plus /> Post an opportunity
          </Link>
        </Button>
      </div>
      <Suspense
        fallback={
          <div className="grid gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-md" />
            ))}
          </div>
        }
      >
        <Body searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Body({ searchParams }: { searchParams: SP }) {
  const s = parse(await searchParams);
  const viewer = await getViewer();
  const { opportunities, nextOffset } = await listOpportunities({
    viewerId: viewer?.id ?? null,
    type: s.type,
    q: s.q || undefined,
    remote: s.remote,
    includeExpired: s.expired,
    sort: s.sort,
    limit: PER_PAGE * s.page,
  });
  const filtering = !!(s.type || s.q || s.remote);

  return (
    <div className="grid grid-cols-1 gap-5">
      <nav className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1 scrollbar-none" aria-label="Types">
        <Link
          href={href(s, { type: undefined, page: undefined })}
          className={chip(!s.type)}
        >
          All
        </Link>
        {OPPORTUNITY_TYPES.map((t) => {
          const meta = OPPORTUNITY_TYPE_META[t];
          return (
            <Link
              key={t}
              href={href(s, { type: t, page: undefined })}
              className={chip(s.type === t)}
            >
              <meta.icon className="size-3.5" /> {meta.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <form action="/opportunities" className="relative w-full sm:w-72">
          {s.type ? <input type="hidden" name="type" value={s.type} /> : null}
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={s.q}
            name="q"
            defaultValue={s.q}
            placeholder="Search by title or organisation"
            aria-label="Search opportunities"
            className="h-10 pl-10"
          />
        </form>
        <Link
          href={href(s, { remote: s.remote ? undefined : "1", page: undefined })}
          aria-pressed={s.remote}
          className={chip(s.remote)}
        >
          <Globe2 className="size-3.5" /> Remote-friendly
        </Link>
        <Link
          href={href(s, { expired: s.expired ? undefined : "1", page: undefined })}
          aria-pressed={s.expired}
          className={chip(s.expired)}
        >
          Show closed
        </Link>
        <span className="flex-1" />
        <TabsNav
          size="sm"
          active={s.sort}
          tabs={[
            { value: "deadline", label: "Closing soon", href: href(s, { sort: undefined, page: undefined }) },
            { value: "new", label: "Newest", href: href(s, { sort: "new", page: undefined }) },
          ]}
        />
      </div>
      {opportunities.length ? (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            {opportunities.map((o) => (
              <OpportunityCard key={o.id} opp={o} />
            ))}
          </div>
          {nextOffset !== null ? (
            <div className="flex justify-center">
              <Button asChild variant="outline">
                <Link href={href(s, { page: String(s.page + 1) })} scroll={false}>
                  Show more
                </Link>
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={Sparkles}
          title={filtering ? "Nothing matches right now" : "No open opportunities"}
          description={filtering ? "Try another type or turn off filters." : "Know of a grant, competition or role? Share it with the community."}
          action={
            <Button asChild>
              <Link href={filtering ? "/opportunities" : "/opportunities/new"}>{filtering ? "Clear filters" : "Post an opportunity"}</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
