import { CalendarClock, Globe2, MapPin } from "@/components/icons";
import { FeaturedBadge } from "@/components/directory/listing-card";
import Link from "next/link";
import { SaveButton } from "@/components/shared/save-button";
import type { OpportunityType } from "@/db/schema";
import { OPPORTUNITY_TYPE_META } from "@/lib/constants";
import type { OpportunityCardData } from "@/lib/queries/opportunities";
import { cn, formatDate } from "@/lib/utils";

export function OpportunityTypeBadge({ type, className }: { type: OpportunityType; className?: string }) {
  const meta = OPPORTUNITY_TYPE_META[type];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-semibold", meta.className, className)}>
      <meta.icon className="size-3" /> {meta.label}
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
      <CalendarClock className="size-3.5" /> {label}
    </span>
  );
}

export function OpportunityCard({ opp: o }: { opp: OpportunityCardData }) {
  const meta = OPPORTUNITY_TYPE_META[o.type];
  return (
    <article className="group relative flex gap-4 rounded-md border p-4 transition-colors hover:bg-muted/50 sm:p-5">
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-md", meta.className)}>
        <meta.icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <OpportunityTypeBadge type={o.type} />
          {o.featured ? (
            <FeaturedBadge />
          ) : null}
          <span className="text-sm text-muted-foreground">{o.organization}</span>
        </div>
        <h3 className="mt-2 text-lg leading-snug font-bold tracking-tight">
          <Link href={`/opportunities/${o.slug}`} className="after:absolute after:inset-0">
            {o.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[15px] text-muted-foreground">{o.summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <Deadline deadline={o.deadline} daysLeft={o.daysLeft} />
          {o.isRemote ? (
            <span className="flex items-center gap-1.5">
              <Globe2 className="size-3.5" /> Remote
            </span>
          ) : null}
          {o.location ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" /> {o.location}
            </span>
          ) : null}
          {o.compensation ? <span className="font-medium text-foreground">{o.compensation}</span> : null}
        </div>
      </div>
      <SaveButton type="opportunity" id={o.id} saved={o.saved} size="icon" showLabel={false} className="relative z-10 -mt-1.5 -mr-1.5" />
    </article>
  );
}
