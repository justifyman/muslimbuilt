import { Coins, FolderKanban, HandHeart, MapPin, Users } from "@/components/icons";
import Link from "next/link";
import { SaveButton } from "@/components/shared/save-button";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { COLLAB_TYPE_LABELS, COMPENSATION_LABELS, LOCATION_TYPE_LABELS } from "@/lib/constants";
import type { CollabCardData } from "@/lib/queries/collabs";
import { cn, excerpt } from "@/lib/utils";


export function CompensationBadge({ value, className }: { value: keyof typeof COMPENSATION_LABELS; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-sm font-medium text-foreground", className)}>
      <Coins className="size-3.5" /> {COMPENSATION_LABELS[value]}
    </span>
  );
}

export function CollabCard({ collab: c, compact = false }: { collab: CollabCardData; compact?: boolean }) {
  return (
    <article className="group relative flex flex-col gap-3 rounded-md border p-5 transition-colors hover:bg-muted/50">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-md bg-muted">
          <HandHeart className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">
            {COLLAB_TYPE_LABELS[c.collabType]}
            {c.status === "closed" ? <span className="ml-2 rounded-md bg-muted px-1.5 py-0.5 text-[13px] font-semibold text-foreground">Closed</span> : null}
          </p>
          <h3 className="text-lg leading-snug font-bold tracking-tight">
            <Link href={`/collaborations/${c.id}`} className="after:absolute after:inset-0">
              {c.title}
            </Link>
          </h3>
        </div>
        <SaveButton type="collaboration" id={c.id} saved={c.saved} size="icon" showLabel={false} className="relative z-10 -mt-1.5 -mr-2" />
      </div>
      {!compact ? <p className="line-clamp-2 text-[15px] text-muted-foreground">{excerpt(c.description, 200)}</p> : null}
      {c.roles.length ? (
        <div className="flex flex-wrap gap-2">
          {c.roles.slice(0, compact ? 3 : 6).map((r) => (
            <span key={r} className="rounded-md border px-2.5 py-1 text-sm font-medium">
              {r}
            </span>
          ))}
        </div>
      ) : null}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-sm text-muted-foreground">
        <CompensationBadge value={c.compensation} />
        <span className="flex items-center gap-1.5">
          <MapPin className="size-3.5" /> {LOCATION_TYPE_LABELS[c.locationType]}
          {c.location ? ` · ${c.location}` : ""}
        </span>
        {c.interestCount ? (
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" /> {c.interestCount} interested
          </span>
        ) : null}
        {c.project && !compact ? (
          <Link href={`/projects/${c.project.slug}`} className="relative z-10 flex items-center gap-1.5 hover:text-foreground hover:underline">
            <FolderKanban className="size-3.5" /> {c.project.title}
          </Link>
        ) : null}
      </div>
      {!compact ? (
        <div className="flex items-center gap-2 border-t pt-3 text-sm text-muted-foreground">
          <Link href={`/u/${c.author.username}`} className="relative z-10 flex items-center gap-2 font-medium text-foreground hover:underline">
            <UserAvatar user={c.author} className="size-6 text-[9px]" /> {c.author.displayName}
          </Link>
          <span>·</span>
          <TimeAgo date={c.createdAt} />
        </div>
      ) : null}
    </article>
  );
}
