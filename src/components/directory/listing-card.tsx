import { BadgeCheck, MapPin } from "@/components/icons";
import Link from "next/link";
import { SaveButton } from "@/components/shared/save-button";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import type { ListingCardData } from "@/lib/queries/listings";
import { cn } from "@/lib/utils";
import { ListingLogo } from "./listing-logo";
import { UpvoteButton } from "./upvote-button";

export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[13px] font-semibold text-primary", className)}>
      <BadgeCheck className="size-3" /> Featured
    </span>
  );
}

/** Ranked-list row: logo · name & tagline · upvote. */
export function ListingRow({ listing: l, rank }: { listing: ListingCardData; rank?: number }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <article className="group relative flex items-center gap-4 rounded-md p-3 transition-colors hover:bg-muted/60 sm:p-4">
      <Link href={`/directory/${l.slug}`} className="absolute inset-0 z-0 rounded-md" aria-label={l.name} />
      {rank ? <span className="hidden w-5 text-right text-sm font-medium text-muted-foreground tabular-nums sm:block">{rank}</span> : null}
      <ListingLogo listing={l} className="size-14 rounded-md" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-[17px] font-bold">{l.name}</h3>
          {l.featured ? <FeaturedBadge /> : null}
        </div>
        <p className="line-clamp-1 text-[15px] text-muted-foreground">{l.tagline}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium", meta.className)}>
            <meta.icon className="size-3" /> {meta.label}
          </span>
          {l.location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" /> {l.location}
            </span>
          ) : null}
          {l.tags.slice(0, 3).map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </div>
      </div>
      <SaveButton type="listing" id={l.id} saved={l.saved} showLabel={false} size="icon-sm" className="relative z-10 hidden opacity-0 transition-opacity group-hover:opacity-100 sm:inline-flex" />
      <UpvoteButton id={l.id} upvoted={l.upvoted} count={l.upvoteCount} />
    </article>
  );
}

/** Compact row for narrow sidebars: logo, name, tagline. */
export function ListingMini({ listing: l }: { listing: Pick<ListingCardData, "slug" | "name" | "tagline" | "logoUrl" | "category" | "featured"> }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <Link href={`/directory/${l.slug}`} className="group flex items-center gap-3 rounded-md p-2.5 transition-colors hover:bg-muted">
      <ListingLogo listing={l} className="size-11 rounded-md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[15px] font-bold">{l.name}</span>
          {l.featured ? <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-label="Featured" /> : null}
        </span>
        <span className="line-clamp-1 text-sm text-muted-foreground">{l.tagline}</span>
        <span className="mt-0.5 flex items-center gap-1 text-[13px] text-muted-foreground">
          <meta.icon className="size-3" /> {meta.label}
        </span>
      </span>
    </Link>
  );
}

/** Large visual card used for featured listings. */
export function ListingFeatureCard({ listing: l }: { listing: ListingCardData }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-md border transition-colors hover:bg-muted/50">
      {/* Sits above the cover and text so the whole card is one target; the upvote row is lifted above it. */}
      <Link href={`/directory/${l.slug}`} className="absolute inset-0 z-[1] rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none" aria-label={l.name} />
      <div className="relative aspect-[16/9] overflow-hidden bg-muted" style={{ backgroundColor: l.cover?.color }}>
        {l.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.cover.thumbUrl ?? l.cover.url} alt="" loading="lazy" className="size-full object-cover" />
        ) : null}
        <FeaturedBadge className="absolute top-3 left-3 bg-background text-foreground" />
      </div>
      <div className="flex flex-1 flex-col p-4 pt-0">
        <div className="relative z-10 -mt-7 flex items-end justify-between">
          <ListingLogo listing={l} className="size-14 rounded-md border-4 border-background" />
          <UpvoteButton id={l.id} upvoted={l.upvoted} count={l.upvoteCount} />
        </div>
        <h3 className="mt-2 text-[17px] font-bold">{l.name}</h3>
        <p className="mt-0.5 line-clamp-2 text-[15px] text-muted-foreground">{l.tagline}</p>
        <span className={cn("mt-3 inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-sm font-medium", meta.className)}>
          <meta.icon className="size-3" /> {meta.label}
        </span>
      </div>
    </article>
  );
}
