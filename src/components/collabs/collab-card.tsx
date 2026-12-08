import { Coins, MapPin } from "@/components/icons";
import Link from "next/link";
import { SaveButton } from "@/components/shared/save-button";
import { RowHeader, RowMeta } from "@/components/shared/row";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { COLLAB_TYPE_LABELS, COMPENSATION_LABELS, LOCATION_TYPE_LABELS } from "@/lib/constants";
import type { CollabCardData } from "@/lib/queries/collabs";
import { cn, excerpt } from "@/lib/utils";


export function CompensationBadge({ value, className }: { value: keyof typeof COMPENSATION_LABELS; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Coins className="size-3" /> {COMPENSATION_LABELS[value]}
    </span>
  );
}

/** A collaboration request, laid out like a post. */
export function CollabCard({ collab: c, compact = false }: { collab: CollabCardData; compact?: boolean }) {
  return (
    <article className="group relative flex gap-3 px-6 py-4">
      <Link href={`/u/${c.author.username}`} className="relative z-10 shrink-0 self-start" aria-label={c.author.displayName}>
        <UserAvatar user={c.author} className="size-9" />
      </Link>
      <div className="min-w-0 flex-1">
        <RowHeader
          who={
            <Link href={`/u/${c.author.username}`} className="relative z-10 hover:underline">
              {c.author.username}
            </Link>
          }
          where={COLLAB_TYPE_LABELS[c.collabType]}
          when={<TimeAgo date={c.createdAt} />}
          action={<SaveButton type="collaboration" id={c.id} saved={c.saved} size="icon-sm" showLabel={false} className="rounded-full text-foreground/80" />}
        />
        <h3 className="mt-0.5 text-[15px] leading-[21px] font-semibold">
          <Link href={`/collaborations/${c.id}`} className="after:absolute after:inset-0">
            {c.title}
          </Link>
          {c.status === "closed" ? <span className="ml-2 text-[13px] font-normal text-muted-foreground">Closed</span> : null}
        </h3>
        {!compact ? <p className="line-clamp-3 text-[15px] leading-[21px]">{excerpt(c.description, 260)}</p> : null}
        {c.roles.length ? <p className="mt-1 text-[14px] text-muted-foreground">Looking for {c.roles.slice(0, compact ? 3 : 5).join(", ")}</p> : null}
        <RowMeta>
          <CompensationBadge value={c.compensation} />
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3" /> {LOCATION_TYPE_LABELS[c.locationType]}
            {c.location ? ` · ${c.location}` : ""}
          </span>
          {c.interestCount ? <span>{c.interestCount} interested</span> : null}
        </RowMeta>
      </div>
    </article>
  );
}
