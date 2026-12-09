import type { Metadata } from "next";
import { Suspense } from "react";
import { emptyOpportunity } from "@/components/forms/defaults";
import { OpportunityForm } from "@/components/forms/opportunity-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Post an opportunity" };

export default function NewOpportunityPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6"
        eyebrow="Opportunities"
        title="Post an opportunity"
        description="Share a competition, grant, scholarship, job, residency or programme. Link to the official application page."
      />
      <Suspense fallback={<FormSkeleton />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  await requireViewer("/opportunities/new");
  return <OpportunityForm initial={emptyOpportunity} />;
}
