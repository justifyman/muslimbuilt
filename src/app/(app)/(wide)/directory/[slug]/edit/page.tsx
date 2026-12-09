import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingForm } from "@/components/forms/listing-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getListing } from "@/lib/queries/listings";
import { ShieldAlert } from "@/components/icons";

export const metadata: Metadata = { title: "Edit listing" };

export default function EditListingPage({ params }: PageProps<"/directory/[slug]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6" eyebrow="Directory" title="Edit listing" />
      <Suspense fallback={<FormSkeleton />}>
        <EditForm params={params} />
      </Suspense>
    </div>
  );
}

async function EditForm({ params }: { params: PageProps<"/directory/[slug]/edit">["params"] }) {
  const { slug } = await params;
  const viewer = await requireViewer(`/directory/${slug}/edit`);
  const l = await getListing(slug, viewer.id);
  if (!l) notFound();
  if (l.ownerId !== viewer.id && viewer.role !== "admin") {
    return <EmptyState icon={ShieldAlert} title="You can't edit this listing" description="Only the person who submitted it (or a muslimbuilt curator) can make changes." />;
  }
  return (
    <ListingForm
      listingId={l.id}
      initial={{
        name: l.name,
        tagline: l.tagline,
        description: l.description,
        category: l.category,
        logo: l.logoUrl ? { url: l.logoUrl, width: 1, height: 1 } : null,
        cover: l.cover,
        website: l.website ?? "",
        links: l.links,
        location: l.location ?? "",
        tags: l.tags,
      }}
    />
  );
}
