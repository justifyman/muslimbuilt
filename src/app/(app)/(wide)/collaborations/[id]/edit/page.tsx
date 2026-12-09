import { ShieldAlert } from "@/components/icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollabForm } from "@/components/forms/collab-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getCollab } from "@/lib/queries/collabs";
import { getUserProjectsLite } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Edit collaboration" };

export default function EditCollabPage({ params }: PageProps<"/collaborations/[id]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6" eyebrow="Collaborations" title="Edit request" />
      <Suspense fallback={<FormSkeleton />}>
        <Form params={params} />
      </Suspense>
    </div>
  );
}

async function Form({ params }: { params: PageProps<"/collaborations/[id]/edit">["params"] }) {
  const { id } = await params;
  const viewer = await requireViewer(`/collaborations/${id}/edit`);
  const c = await getCollab(id, viewer.id);
  if (!c) notFound();
  if (c.authorId !== viewer.id && viewer.role !== "admin") {
    return <EmptyState icon={ShieldAlert} title="You can't edit this request" description="Only the person who posted it can make changes." />;
  }
  const projects = await getUserProjectsLite(c.authorId);
  return (
    <CollabForm
      collabId={c.id}
      projects={projects}
      initial={{
        title: c.title,
        description: c.description,
        roles: c.roles,
        collabType: c.collabType,
        compensation: c.compensation,
        locationType: c.locationType,
        location: c.location ?? "",
        contactMethod: c.contactMethod,
        contactValue: c.contactValue ?? "",
        projectId: c.projectId,
      }}
    />
  );
}
