import { ShieldAlert } from "@/components/icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectForm } from "@/components/forms/project-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getProject } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Edit project" };

export default function EditProjectPage({ params }: PageProps<"/projects/[slug]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader className="mb-6" eyebrow="Projects" title="Edit project" />
      <Suspense fallback={<FormSkeleton />}>
        <Form params={params} />
      </Suspense>
    </div>
  );
}

async function Form({ params }: { params: PageProps<"/projects/[slug]/edit">["params"] }) {
  const { slug } = await params;
  const viewer = await requireViewer(`/projects/${slug}/edit`);
  const p = await getProject(slug, viewer.id);
  if (!p) notFound();
  const isOwner = p.ownerId === viewer.id;
  const isTeam = isOwner || p.contributors.some((c) => c.id === viewer.id);
  if (!isTeam) {
    return <EmptyState icon={ShieldAlert} title="You can't edit this project" description="Only the owner and contributors can edit a project." />;
  }
  return (
    <ProjectForm
      projectId={p.id}
      ownerUsername={p.owner.username}
      canManageTeam={isOwner}
      initial={{
        title: p.title,
        summary: p.summary,
        description: p.description,
        cover: p.cover,
        images: p.images,
        category: p.category,
        tags: p.tags,
        status: p.status,
        links: p.links,
        contributors: p.contributors.map((c) => ({ username: c.username, displayName: c.displayName, avatarUrl: c.avatarUrl, role: c.role })),
      }}
    />
  );
}
