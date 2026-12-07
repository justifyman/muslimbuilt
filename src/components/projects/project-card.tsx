import { CaretUp, MessageCircle, Users } from "@/components/icons";
import Link from "next/link";
import { SaveButton } from "@/components/shared/save-button";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { ProjectCardData } from "@/lib/queries/projects";
import { cn, formatCount } from "@/lib/utils";
import { ProjectStatusBadge } from "./status-badge";

export function ProjectCard({ project: p, className }: { project: ProjectCardData; className?: string }) {
  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-md border transition-colors hover:bg-muted/50", className)}>
      <div className="relative aspect-[16/10] overflow-hidden" style={{ backgroundColor: p.cover?.color ?? "var(--muted)" }}>
        {p.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.cover.thumbUrl ?? p.cover.url}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : null}
        <ProjectStatusBadge status={p.status} className="absolute top-3 left-3 bg-background text-foreground" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm text-muted-foreground">{p.category}</p>
        <h3 className="mt-0.5 line-clamp-1 text-[17px] font-bold tracking-tight">
          <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[15px] text-muted-foreground">{p.summary}</p>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link href={`/u/${p.owner.username}`} className="relative z-10 flex min-w-0 items-center gap-2 text-sm font-medium hover:underline">
            <UserAvatar user={p.owner} className="size-6 text-[9px]" />
            <span className="truncate">{p.owner.displayName}</span>
          </Link>
          <span className="ml-auto flex items-center gap-3 text-sm text-muted-foreground tabular-nums">
            {p.contributorCount ? (
              <span className="flex items-center gap-1" title="Contributors">
                <Users className="size-3.5" /> {p.contributorCount + 1}
              </span>
            ) : null}
            <span className="flex items-center gap-1" title="Comments">
              <MessageCircle className="size-3.5" /> {formatCount(p.commentCount)}
            </span>
            <span className="flex items-center gap-0.5 font-medium text-foreground" title="Upvotes">
              <CaretUp className="size-3.5" /> {formatCount(p.upvoteCount)}
            </span>
          </span>
          <SaveButton type="project" id={p.id} saved={p.saved} size="icon" showLabel={false} className="relative z-10 -mr-2" />
        </div>
      </div>
    </article>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="grid gap-2 p-4">
        <div className="h-3 w-16 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded-md bg-muted" />
        <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}
