import { BadgeCheck, CalendarClock, MapPin } from "@/components/icons";
import { LetterTile, RowHeader, RowMeta } from "@/components/shared/row";
import Link from "next/link";
import { SaveButton } from "@/components/shared/save-button";
import type { OpportunityType } from "@/db/schema";
import { OPPORTUNITY_TYPE_META } from "@/lib/constants";
import type { OpportunityCardData } from "@/lib/queries/opportunities";
import { cn, formatDate } from "@/lib/utils";

export function OpportunityTypeBadge({ type, className }: { type: OpportunityType; className?: string }) {
  const meta = OPPORTUNITY_TYPE_META[type];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground", className)}>
      <meta.icon className="size-3.5" /> {meta.label}
    </span>
  );
}

/** Deadline with urgency colouring. `daysLeft` comes from the database clock. */
/** Deadlines are stored as 23:59:59 UTC on the chosen day, so they are always shown in UTC. */
export function Deadline({ deadline, daysLeft, className }: { deadline: Date | null; daysLeft: number | null; className?: string }) {
  if (!deadline || daysLeft === null) {
    return <span className={cn("text-sm text-muted-foreground", className)}>Rolling — no deadline</span>;
  }
  const label =
    daysLeft < 0 ? "Closed" : daysLeft === 0 ? "Closes today" : daysLeft === 1 ? "1 day left" : daysLeft <= 30 ? `${daysLeft} days left` : `Closes ${formatDate(deadline, { dateStyle: "medium", timeZone: "UTC" })}`;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium",
        daysLeft < 0 ? "text-muted-foreground line-through" : daysLeft <= 7 ? "text-destructive" : daysLeft <= 21 ? "font-semibold text-foreground" : "text-muted-foreground",
        className,
      )}
      title={`Deadline: ${formatDate(deadline, { dateStyle: "full", timeZone: "UTC" })}`}
    >
      <CalendarClock className="size-3" /> {label}
    </span>
  );
}

/** An opportunity, laid out like a post from the organisation offering it. */
export function OpportunityCard({ opp: o }: { opp: OpportunityCardData }) {
  return (
    <article className="group relative flex gap-3 px-4 py-4">
      <LetterTile name={o.organization} />
      <div className="min-w-0 flex-1">
        <RowHeader
          who={
            <span className="flex items-center gap-1">
              {o.organization}
              {o.featured ? <BadgeCheck className="size-3.5 shrink-0" aria-label="Featured" /> : null}
            </span>
          }
          where={OPPORTUNITY_TYPE_META[o.type].label}
          action={<SaveButton type="opportunity" id={o.id} saved={o.saved} size="icon-sm" showLabel={false} className="rounded-full text-foreground/80" />}
        />
        <h3 className="mt-0.5 text-[14px] leading-[21px] font-semibold">
          <Link href={`/opportunities/${o.slug}`} className="after:absolute after:inset-0">
            {o.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-[14px] leading-[21px]">{o.summary}</p>
        <RowMeta>
          <Deadline deadline={o.deadline} daysLeft={o.daysLeft} className="text-[12px]" />
          {o.isRemote ? <span>Remote</span> : null}
          {o.location ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3" /> {o.location}
            </span>
          ) : null}
          {o.compensation ? <span className="text-foreground/85">{o.compensation}</span> : null}
        </RowMeta>
      </div>
    </article>
  );
}
