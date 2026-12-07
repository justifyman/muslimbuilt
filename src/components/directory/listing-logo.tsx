import { LISTING_CATEGORY_META } from "@/lib/constants";
import type { ListingCategory } from "@/db/schema";
import { cn } from "@/lib/utils";

export function ListingLogo({
  listing,
  className,
}: {
  listing: { name: string; logoUrl: string | null; category: ListingCategory };
  className?: string;
}) {
  if (listing.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={listing.logoUrl} alt="" className={cn("size-12 shrink-0 rounded-md border bg-card object-cover", className)} />
    );
  }
  const meta = LISTING_CATEGORY_META[listing.category];
  return (
    <span
      className={cn("grid size-12 shrink-0 place-items-center rounded-md border text-xl font-bold", meta.className, className)}
      aria-hidden
    >
      {listing.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
