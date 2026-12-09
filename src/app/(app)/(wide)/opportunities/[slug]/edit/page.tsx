import { ShieldAlert } from "@/components/icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OpportunityForm } from "@/components/forms/opportunity-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getOpportunity } from "@/lib/queries/opportunities";

export const metadata: Metadata = { title: "Edit opportunity" };

export default function EditOpportunityPage({ params }: PageProps<"/opportunities/[slug]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6" eyebrow="Opportunities" title="Edit opportunity" />
      <Suspense fallback={<FormSkeleton />}>
        <Form params={params} />
      </Suspense>
    </div>
  );
}

async function Form({ params }: { params: PageProps<"/opportunities/[slug]/edit">["params"] }) {
  const { slug } = await params;
  const viewer = await requireViewer(`/opportunities/${slug}/edit`);
  const o = await getOpportunity(slug, viewer.id);
  if (!o) notFound();
  if (o.postedById !== viewer.id && viewer.role !== "admin") {
    return <EmptyState icon={ShieldAlert} title="You can't edit this" description="Only the person who posted it can make changes." />;
  }
  return (
    <OpportunityForm
      oppId={o.id}
      initial={{
        title: o.title,
        organization: o.organization,
        type: o.type,
        summary: o.summary,
        description: o.description,
        eligibility: o.eligibility,
        deadline: o.deadline ? o.deadline.toISOString().slice(0, 10) : "",
        location: o.location ?? "",
        isRemote: o.isRemote,
        compensation: o.compensation ?? "",
        applyUrl: o.applyUrl,
        cover: o.cover,
        tags: o.tags,
      }}
    />
  );
}
