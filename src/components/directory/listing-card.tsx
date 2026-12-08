import { BadgeCheck } from "@/components/icons";
import Link from "next/link";
import { FeaturedPill } from "@/components/shared/badges";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import type { ListingCardData } from "@/lib/queries/listings";
import { ListingLogo } from "./listing-logo";
import { UpvoteButton } from "./upvote-button";

export function FeaturedBadge({ className }: { className?: string }) {
  return <FeaturedPill className={className} />;
}

/** A directory listing as a row: logo, name and category, tagline, and an upvote pill on the right. */
export function ListingRow({ listing: l }: { listing: ListingCardData; rank?: number }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <article className="group relative flex gap-3 px-6 py-4">
      <ListingLogo listing={l} className="size-9 rounded-[10px] text-[13px]" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-1 text-[15px] leading-5 font-semibold">
              <Link href={`/directory/${l.slug}`} className="truncate after:absolute after:inset-0">
                {l.name}
              </Link>
              {l.featured ? <BadgeCheck className="size-3.5 shrink-0" aria-label="Featured" /> : null}
            </h3>
            <p className="truncate text-[15px] leading-5 text-muted-foreground">
              {meta.label}
              {l.location ? ` · ${l.location}` : ""}
            </p>
          </div>
          <UpvoteButton id={l.id} upvoted={l.upvoted} count={l.upvoteCount} />
        </div>
        <p className="mt-1.5 line-clamp-2 text-[15px] leading-[21px]">{l.tagline}</p>
        {l.tags.length ? <p className="mt-1.5 truncate text-[14px] text-muted-foreground">{l.tags.slice(0, 4).map((t) => `#${t}`).join("  ")}</p> : null}
      </div>
    </article>
  );
}

export const ListingCard = ListingRow;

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

