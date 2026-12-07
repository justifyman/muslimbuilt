import { FolderKanban, Plus, Search } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard, ProjectCardSkeleton } from "@/components/projects/project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PROJECT_STATUSES, type ProjectStatus } from "@/db/schema";
import { getViewer } from "@/lib/auth";
import { PROJECT_CATEGORIES, PROJECT_STATUS_META } from "@/lib/constants";
import { listProjects } from "@/lib/queries/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Ideas, works in progress and finished projects from Muslim creatives — and the teams behind them.",
};

type SP = PageProps<"/projects">["searchParams"];
const PER_PAGE = 18;

function parse(sp: Awaited<SP>) {
  const status = PROJECT_STATUSES.includes(sp.status as ProjectStatus) ? (sp.status as ProjectStatus) : undefined;
  const category = PROJECT_CATEGORIES.includes(sp.category as (typeof PROJECT_CATEGORIES)[number]) ? (sp.category as string) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const tag = typeof sp.tag === "string" ? sp.tag.slice(0, 40) : undefined;
  const sort = sp.sort === "new" || sp.sort === "popular" ? sp.sort : "updated";
  const page = Math.min(Math.max(Number(sp.page) || 1, 1), 20);
  return { status, category, q, tag, sort, page } as const;
}

function href(s: ReturnType<typeof parse>, patch: Record<string, string | undefined>) {
  const merged: Record<string, string | undefined> = {
    status: s.status,
    category: s.category,
    q: s.q || undefined,
    tag: s.tag,
    sort: s.sort === "updated" ? undefined : s.sort,
    ...patch,
  };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const str = p.toString();
  return str ? `/projects?${str}` : "/projects";
}

export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Ideas, works in progress and finished pieces — and the teams making them.</p>
        </div>
        <Button asChild className="h-10 rounded-md px-4">
          <Link href="/projects/new">
            <Plus /> Start a project
          </Link>
        </Button>
      </div>
      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <ProjectsBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProjectsBody({ searchParams }: { searchParams: SP }) {
  const s = parse(await searchParams);
  const viewer = await getViewer();
  const { projects, nextOffset } = await listProjects({
    viewerId: viewer?.id ?? null,
    status: s.status,
    category: s.category,
    q: s.q || undefined,
    tag: s.tag,
    sort: s.sort,
    limit: PER_PAGE * s.page,
  });
  const filtering = !!(s.status || s.category || s.q || s.tag);

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <TabsNav
          active={s.status ?? "all"}
          tabs={[
            { value: "all", label: "All", href: href(s, { status: undefined }) },
            ...PROJECT_STATUSES.map((st) => ({ value: st, label: PROJECT_STATUS_META[st].label, icon: PROJECT_STATUS_META[st].icon, href: href(s, { status: st }) })),
          ]}
        />
        <span className="flex-1" />
        <form action="/projects" className="relative w-full sm:w-64">
          {s.status ? <input type="hidden" name="status" value={s.status} /> : null}
          {s.category ? <input type="hidden" name="category" value={s.category} /> : null}
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={s.q}
            name="q"
            defaultValue={s.q}
            placeholder="Search projects"
            aria-label="Search projects"
            className="h-10 pl-10"
          />
        </form>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="-mx-1 flex min-w-0 max-w-full gap-2 overflow-x-auto px-1 pb-1 scrollbar-none" aria-label="Categories">
          {[undefined, ...PROJECT_CATEGORIES].map((c) => (
            <Link
              key={c ?? "all"}
              href={href(s, { category: c })}
              className={chip(s.category === c)}
            >
              {c ?? "Every category"}
            </Link>
          ))}
        </nav>
        <TabsNav
          size="sm"
          active={s.sort}
          tabs={[
            { value: "updated", label: "Recently updated", href: href(s, { sort: undefined }) },
            { value: "new", label: "Newest", href: href(s, { sort: "new" }) },
            { value: "popular", label: "Popular", href: href(s, { sort: "popular" }) },
          ]}
        />
      </div>
      {s.q || s.tag ? (
        <p className="-mt-2 text-sm text-muted-foreground">
          {s.q ? <>Results for “{s.q}”</> : <>Tagged #{s.tag}</>} ·{" "}
          <Link href={href(s, { q: undefined, tag: undefined })} className="text-primary hover:underline">
            clear
          </Link>
        </p>
      ) : null}
      {projects.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
          {nextOffset !== null ? (
            <div className="flex justify-center">
              <Button asChild variant="outline">
                <Link href={href(s, { page: String(s.page + 1) })} scroll={false}>
                  Show more projects
                </Link>
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={FolderKanban}
          title={filtering ? "No projects match" : "No projects yet"}
          description={filtering ? "Try a different status, category or search." : "Start the first one — even a rough idea is welcome."}
          action={
            <Button asChild>
              <Link href={filtering ? "/projects" : "/projects/new"}>{filtering ? "Clear filters" : "Start a project"}</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
