import { HandHeart, Plus, Search } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CollabCard } from "@/components/collabs/collab-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { chip } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { COLLAB_TYPES, COMPENSATIONS, LOCATION_TYPES } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { COLLAB_TYPE_LABELS, COMPENSATION_LABELS, LOCATION_TYPE_LABELS } from "@/lib/constants";
import { listCollabs } from "@/lib/queries/collabs";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Collaborations",
  description: "Find co-founders, freelancers, creative partners and mentors in the Muslim creative community.",
};

type SP = PageProps<"/collaborations">["searchParams"];
const PER_PAGE = 20;
const pick = <T extends string>(list: readonly T[], v: unknown) => (list.includes(v as T) ? (v as T) : undefined);

function parse(sp: Awaited<SP>) {
  return {
    type: pick(COLLAB_TYPES, sp.type),
    comp: pick(COMPENSATIONS, sp.comp),
    where: pick(LOCATION_TYPES, sp.where),
    q: typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "",
    closed: sp.closed === "1",
    page: Math.min(Math.max(Number(sp.page) || 1, 1), 20),
  };
}
type State = ReturnType<typeof parse>;

function href(s: State, patch: Partial<Record<"type" | "comp" | "where" | "q" | "closed" | "page", string | undefined>>) {
  const merged: Record<string, string | undefined> = { type: s.type, comp: s.comp, where: s.where, q: s.q || undefined, closed: s.closed ? "1" : undefined, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const str = p.toString();
  return str ? `/collaborations?${str}` : "/collaborations";
}

export default function CollaborationsPage({ searchParams }: PageProps<"/collaborations">) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        className="mb-0"
        title="Collaborations"
        description="Co-founders, freelancers, creative partners and mentors. Post what you need, or offer what you can do."
        actions={
          <Button asChild size="lg">
            <Link href="/collaborations/new">
              <Plus /> Post a request
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        }
      >
        <Body searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function FilterGroup<T extends string>({ label, options, labels, active, make }: { label: string; options: readonly T[]; labels: Record<T, string>; active?: T; make: (v?: T) => string }) {
  return (
    <div>
      <p className="mb-2 text-[15px] font-bold">{label}</p>
      <div className="flex flex-wrap gap-2">
        <Link href={make(undefined)} className={chip(!active)}>
          Any
        </Link>
        {options.map((o) => (
          <Link
            key={o}
            href={make(o)}
            className={chip(active === o)}
          >
            {labels[o]}
          </Link>
        ))}
      </div>
    </div>
  );
}

async function Body({ searchParams }: { searchParams: SP }) {
  const s = parse(await searchParams);
  const viewer = await getViewer();
  const { collabs, nextOffset } = await listCollabs({
    viewerId: viewer?.id ?? null,
    collabType: s.type,
    compensation: s.comp,
    locationType: s.where,
    q: s.q || undefined,
    includeClosed: s.closed,
    limit: PER_PAGE * s.page,
  });
  const filtering = !!(s.type || s.comp || s.where || s.q);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <aside className="grid h-fit gap-6 rounded-md border p-4 lg:sticky lg:top-20 lg:order-last">
        <form action="/collaborations" className="relative">
          {s.type ? <input type="hidden" name="type" value={s.type} /> : null}
          {s.comp ? <input type="hidden" name="comp" value={s.comp} /> : null}
          {s.where ? <input type="hidden" name="where" value={s.where} /> : null}
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input key={s.q} name="q" defaultValue={s.q} placeholder="Search roles, titles…" aria-label="Search collaborations" className="h-11 pl-10" />
        </form>
        <FilterGroup label="Type" options={COLLAB_TYPES} labels={COLLAB_TYPE_LABELS} active={s.type} make={(v) => href(s, { type: v, page: undefined })} />
        <FilterGroup label="Compensation" options={COMPENSATIONS} labels={COMPENSATION_LABELS} active={s.comp} make={(v) => href(s, { comp: v, page: undefined })} />
        <FilterGroup label="Location" options={LOCATION_TYPES} labels={LOCATION_TYPE_LABELS} active={s.where} make={(v) => href(s, { where: v, page: undefined })} />
        <Link href={href(s, { closed: s.closed ? undefined : "1", page: undefined })} className="flex items-center gap-2.5 text-[15px] hover:underline" role="checkbox" aria-checked={s.closed}>
          <span className={cn("grid size-5 place-items-center rounded-md border text-[13px]", s.closed && "border-primary bg-primary text-primary-foreground")}>{s.closed ? "✓" : null}</span>
          Include closed requests
        </Link>
      </aside>
      <section className="min-w-0">
        {s.q ? (
          <p className="mb-3 text-[15px] text-muted-foreground">
            Results for “{s.q}” ·{" "}
            <Link href={href(s, { q: undefined })} className="text-primary hover:underline">
              clear
            </Link>
          </p>
        ) : null}
        {collabs.length ? (
          <>
            <div className="grid gap-3">
              {collabs.map((c) => (
                <CollabCard key={c.id} collab={c} />
              ))}
            </div>
            {nextOffset !== null ? (
              <div className="mt-6 flex justify-center">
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
            icon={HandHeart}
            title={filtering ? "No requests match" : "No open requests yet"}
            description={filtering ? "Try widening your filters." : "Looking for a partner, a freelancer or a mentor? Post the first request."}
            action={
              <Button asChild>
                <Link href={filtering ? "/collaborations" : "/collaborations/new"}>{filtering ? "Clear filters" : "Post a request"}</Link>
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
