import { BadgeCheck, MapPin } from "@/components/icons";
import Link from "next/link";
import { FeaturedPill } from "@/components/shared/badges";
import { SaveButton } from "@/components/shared/save-button";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import type { ListingCardData } from "@/lib/queries/listings";
import { cn } from "@/lib/utils";
import { ListingLogo } from "./listing-logo";
import { UpvoteButton } from "./upvote-button";

export function FeaturedBadge({ className }: { className?: string }) {
  return <FeaturedPill className={className} />;
}

/** A row's dot-separated topics under the tagline. */
function Topics({ listing: l }: { listing: ListingCardData }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[12px] leading-4 text-muted-foreground">
      <meta.icon className="size-3.5 shrink-0" />
      <Link href={`/?category=${l.category}`} className="relative z-10 shrink-0 hover:text-foreground hover:underline">
        {meta.label}
      </Link>
      {l.location ? (
        <span className="flex min-w-0 items-center gap-1.5 max-sm:hidden">
          <span aria-hidden>•</span>
          <span className="flex min-w-0 items-center gap-1 truncate">
            <MapPin className="size-3 shrink-0" /> {l.location}
          </span>
        </span>
      ) : null}
      {l.tags.slice(0, 2).map((t) => (
        <span key={t} className="flex shrink-0 items-center gap-1.5 max-sm:hidden">
          <span aria-hidden>•</span>
          <Link href={`/?tag=${encodeURIComponent(t)}`} className="relative z-10 hover:text-foreground hover:underline">
            #{t}
          </Link>
        </span>
      ))}
    </div>
  );
}

/**
 * A directory listing as Peerlist lists a project in Spotlight: the 48px icon, the name, the
 * tagline, the topics, and on the right a save button and the upvote box. The whole row opens it.
 */
export function ListingRow({ listing: l, rank }: { listing: ListingCardData; rank?: number }) {
  return (
    <article className="group relative flex items-center gap-4 px-4 py-4 transition-colors hover:bg-hover">
      <ListingLogo listing={l} className="size-12 rounded-xl" />
      <div className="min-w-0 flex-1">
        <h3 className="flex min-w-0 items-center gap-1.5 text-[15px] leading-5 font-semibold text-foreground">
          <Link href={`/directory/${l.slug}`} className="truncate after:absolute after:inset-0">
            {rank ? `${rank}. ` : ""}
            {l.name}
          </Link>
          {l.featured ? <BadgeCheck className="size-4 shrink-0 text-brand" aria-label="Featured" /> : null}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-[14px] leading-5 text-content">{l.tagline}</p>
        <Topics listing={l} />
      </div>
      <SaveButton
        type="listing"
        id={l.id}
        saved={l.saved}
        variant="outline"
        size="icon"
        showLabel={false}
        className="relative z-10 size-9 rounded-lg border-edge bg-background text-muted-foreground shadow-xs hover:bg-hover hover:text-foreground max-sm:hidden [&_svg]:size-[18px]"
      />
      <UpvoteButton id={l.id} upvoted={l.upvoted} count={l.upvoteCount} variant="box" />
    </article>
  );
}

export const ListingCard = ListingRow;

/** Compact row for narrow sidebars: logo, name, tagline. */
export function ListingMini({ listing: l }: { listing: Pick<ListingCardData, "slug" | "name" | "tagline" | "logoUrl" | "category" | "featured"> }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <Link href={`/directory/${l.slug}`} className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-hover">
      <ListingLogo listing={l} className="size-11 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[14px] font-semibold">{l.name}</span>
          {l.featured ? <BadgeCheck className={cn("size-3.5 shrink-0 text-brand")} aria-label="Featured" /> : null}
        </span>
        <span className="line-clamp-1 text-sm text-muted-foreground">{l.tagline}</span>
        <span className="mt-0.5 flex items-center gap-1 text-[12px] text-muted-foreground">
          <meta.icon className="size-3" /> {meta.label}
        </span>
      </span>
    </Link>
  );
}
