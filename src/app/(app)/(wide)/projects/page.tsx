import { FolderKanban, Plus } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard, ProjectCardSkeleton } from "@/components/projects/project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ChipDivider, FilterBar, ResultsNote } from "@/components/shared/filter-bar";
import { PageHeader } from "@/components/shared/page-header";
import { SearchField } from "@/components/shared/search-field";
import { chip, TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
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
    <div className="grid grid-cols-1">
      <PageHeader
        className="mb-0"
        title="Projects"
        description="Ideas, works in progress and finished pieces — and the teams making them."
        actions={
          <Button asChild>
            <Link href="/projects/new">
              <Plus /> Start a project
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="-mx-4 grid divide-y">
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
    <div className="grid grid-cols-1">
      <FilterBar
        label="Categories"
        search={<SearchField action="/projects" placeholder="Search projects" defaultValue={s.q} hidden={{ status: s.status, category: s.category }} />}
        sort={
          <TabsNav
            size="sm"
            active={s.sort}
            tabs={[
              { value: "updated", label: "Recent", href: href(s, { sort: undefined }) },
              { value: "new", label: "Newest", href: href(s, { sort: "new" }) },
              { value: "popular", label: "Popular", href: href(s, { sort: "popular" }) },
            ]}
          />
        }
      >
        <Link href={href(s, { status: undefined })} className={chip(!s.status)}>
          All
        </Link>
        {PROJECT_STATUSES.map((st) => {
          const meta = PROJECT_STATUS_META[st];
          return (
            <Link key={st} href={href(s, { status: st })} className={chip(s.status === st)}>
              <meta.icon className="size-3.5" /> {meta.label}
            </Link>
          );
        })}
        <ChipDivider />
        {PROJECT_CATEGORIES.map((c) => (
          <Link key={c} href={href(s, { category: s.category === c ? undefined : c })} aria-pressed={s.category === c} className={chip(s.category === c)}>
            {c}
          </Link>
        ))}
      </FilterBar>
      {s.q || s.tag ? (
        <ResultsNote clearHref={href(s, { q: undefined, tag: undefined })}>{s.q ? <>Results for “{s.q}”</> : <>Tagged #{s.tag}</>}</ResultsNote>
      ) : null}
      {projects.length ? (
        <>
          <div className="-mx-4 grid divide-y">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
          {nextOffset !== null ? (
            <div className="flex justify-center py-6">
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
