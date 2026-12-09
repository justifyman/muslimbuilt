import { Eye, Upvote, Pencil, Plus, Store, Trash2 } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedBadge } from "@/components/directory/listing-card";
import { ListingLogo } from "@/components/directory/listing-logo";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireViewer } from "@/lib/auth";
import { deleteListing } from "@/lib/actions/listings";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import { listListings } from "@/lib/queries/listings";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your listings" };

export default function MyListingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6"
        eyebrow="Directory"
        title="Your listings"
        description="Everything you've added to the directory. Edit details, check likes or remove a listing."
        actions={
          <Button asChild>
            <Link href="/directory/submit">
              <Plus /> New listing
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-24 rounded-md" />
            ))}
          </div>
        }
      >
        <Mine />
      </Suspense>
    </div>
  );
}

async function Mine() {
  const viewer = await requireViewer("/directory/mine");
  const { listings } = await listListings({ viewerId: viewer.id, ownerId: viewer.id, sort: "new", limit: 100 });
  if (!listings.length) {
    return (
      <EmptyState
        icon={Store}
        title="You haven't listed anything yet"
        description="Creators, studios, products, initiatives and tools all belong here."
        action={
          <Button asChild>
            <Link href="/directory/submit">Submit your first listing</Link>
          </Button>
        }
      />
    );
  }
  return (
    <ul className="grid gap-3">
      {listings.map((l) => {
        const meta = LISTING_CATEGORY_META[l.category];
        return (
          <li key={l.id} className="flex flex-wrap items-center gap-4 rounded-md border bg-card p-4">
            <ListingLogo listing={l} className="size-14" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/directory/${l.slug}`} className="font-semibold hover:underline">
                  {l.name}
                </Link>
                {l.featured ? <FeaturedBadge /> : null}
              </div>
              <p className="line-clamp-1 text-sm text-muted-foreground">{l.tagline}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5", meta.className)}>
                  <meta.icon className="size-3" /> {meta.label}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Upvote className="size-3" /> {l.upvoteCount} {l.upvoteCount === 1 ? "like" : "likes"}
                </span>
                <span>Added {formatDate(l.createdAt)}</span>
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button asChild variant="ghost" size="sm">
                <Link href={`/directory/${l.slug}`}>
                  <Eye /> View
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={`/directory/${l.slug}/edit`}>
                  <Pencil /> Edit
                </Link>
              </Button>
              <ConfirmAction
                title={`Delete ${l.name}?`}
                description="This removes the listing and its likes permanently."
                action={deleteListing.bind(null, l.id)}
                successMessage="Listing deleted"
                trigger={
                  <Button variant="ghost" size="icon-sm" className="text-destructive" aria-label={`Delete ${l.name}`}>
                    <Trash2 />
                  </Button>
                }
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
