import type { Metadata } from "next";
import { Suspense } from "react";
import { CollabForm } from "@/components/forms/collab-form";
import { emptyCollab } from "@/components/forms/defaults";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getUserProjectsLite } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Post a collaboration request" };

export default function NewCollabPage({ searchParams }: PageProps<"/collaborations/new">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6"
        eyebrow="Collaborations"
        title="Post a collaboration request"
        description="Be specific about the work, the people you need and the terms — clear requests get better replies."
      />
      <Suspense fallback={<FormSkeleton />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/collaborations/new">["searchParams"] }) {
  const [sp, viewer] = await Promise.all([searchParams, requireViewer("/collaborations/new")]);
  const projects = await getUserProjectsLite(viewer.id);
  const preset = projects.find((p) => p.slug === sp.project);
  return <CollabForm projects={projects} initial={{ ...emptyCollab, projectId: preset?.id ?? null }} />;
}
