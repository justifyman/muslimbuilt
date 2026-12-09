import type { Metadata } from "next";
import { Suspense } from "react";
import { emptyListing } from "@/components/forms/defaults";
import { ListingForm } from "@/components/forms/listing-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Submit a listing" };

export default function SubmitListingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6"
        eyebrow="Directory"
        title="Submit a listing"
        description="Add yourself, your studio, product, organisation or a resource you've built. Listings go live immediately; curators may feature standout entries."
      />
      <Suspense fallback={<FormSkeleton />}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  await requireViewer("/directory/submit");
  return <ListingForm initial={emptyListing} />;
}
