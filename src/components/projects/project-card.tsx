import { CaretUp, MessageCircle, Users } from "@/components/icons";
import Link from "next/link";
import { RowHeader, RowMeta } from "@/components/shared/row";
import { SaveButton } from "@/components/shared/save-button";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { PROJECT_STATUS_META } from "@/lib/constants";
import type { ProjectCardData } from "@/lib/queries/projects";
import { cn, formatCount } from "@/lib/utils";

/** A project, laid out like a post: who made it, what it is, its cover, then its numbers. */
export function ProjectCard({ project: p, className }: { project: ProjectCardData; className?: string }) {
  const status = PROJECT_STATUS_META[p.status];
  return (
    <article className={cn("group relative flex gap-3 px-6 py-4", className)}>
      <Link href={`/u/${p.owner.username}`} className="relative z-10 shrink-0 self-start" aria-label={p.owner.displayName}>
        <UserAvatar user={p.owner} className="size-9" />
      </Link>
      <div className="min-w-0 flex-1">
        <RowHeader
          who={
            <Link href={`/u/${p.owner.username}`} className="relative z-10 hover:underline">
              {p.owner.username}
            </Link>
          }
          where={p.category}
          when={<TimeAgo date={p.updatedAt} />}
          action={<SaveButton type="project" id={p.id} saved={p.saved} size="icon-sm" showLabel={false} className="rounded-full text-foreground/80" />}
        />
        <h3 className="mt-0.5 text-[15px] leading-[21px] font-semibold">
          <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-[15px] leading-[21px]">{p.summary}</p>
        {p.cover ? (
          <div className="mt-2.5 aspect-[16/9] w-full max-w-[520px] overflow-hidden rounded-lg border" style={{ backgroundColor: p.cover.color ?? "var(--muted)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover.thumbUrl ?? p.cover.url} alt="" loading="lazy" className="size-full object-cover" />
          </div>
        ) : null}
        <RowMeta>
          <span className="flex items-center gap-1 text-foreground/85 tabular-nums" title="Upvotes">
            <CaretUp className="size-3" /> {formatCount(p.upvoteCount)}
          </span>
          {p.commentCount ? (
            <span className="flex items-center gap-1.5 tabular-nums" title="Comments">
              <MessageCircle className="size-3" /> {formatCount(p.commentCount)}
            </span>
          ) : null}
          {p.contributorCount ? (
            <span className="flex items-center gap-1.5" title="Team">
              <Users className="size-3" /> {p.contributorCount + 1}
            </span>
          ) : null}
          <span className="flex items-center gap-1.5">
            <status.icon className="size-3" /> {status.label}
          </span>
        </RowMeta>
      </div>
    </article>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="flex gap-3 px-6 py-4">
      <div className="size-9 shrink-0 animate-pulse rounded-full bg-muted" />
      <div className="min-w-0 flex-1">
        <div className="h-3.5 w-40 animate-pulse rounded-full bg-muted" />
        <div className="mt-2.5 h-3.5 w-2/3 animate-pulse rounded-full bg-muted" />
        <div className="mt-3 aspect-[16/9] w-full max-w-[520px] animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
