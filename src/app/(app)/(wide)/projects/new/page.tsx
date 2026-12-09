import type { Metadata } from "next";
import { Suspense } from "react";
import { emptyProject } from "@/components/forms/defaults";
import { ProjectForm } from "@/components/forms/project-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Start a project" };

export default function NewProjectPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6"
        eyebrow="Projects"
        title="Start a project"
        description="Document something you're making — from a rough idea to a finished piece. Add your team, share progress and find collaborators."
      />
      <Suspense fallback={<FormSkeleton />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const viewer = await requireViewer("/projects/new");
  return <ProjectForm initial={emptyProject} ownerUsername={viewer.username} />;
}
