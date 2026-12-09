import { ShieldAlert } from "@/components/icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GalleryForm } from "@/components/forms/gallery-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getGalleryItem } from "@/lib/queries/gallery";
import { getUserProjectsLite } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Edit work" };

export default function EditGalleryItemPage({ params }: PageProps<"/gallery/[id]/edit">) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader className="mb-6" eyebrow="Gallery" title="Edit work" />
      <Suspense fallback={<FormSkeleton />}>
        <Form params={params} />
      </Suspense>
    </div>
  );
}

async function Form({ params }: { params: PageProps<"/gallery/[id]/edit">["params"] }) {
  const { id } = await params;
  const viewer = await requireViewer(`/gallery/${id}/edit`);
  const item = await getGalleryItem(id, viewer.id);
  if (!item) notFound();
  if (item.authorId !== viewer.id) {
    return <EmptyState icon={ShieldAlert} title="You can't edit this" description="Only the person who shared this work can edit it." />;
  }
  const projects = await getUserProjectsLite(viewer.id);
  return (
    <GalleryForm
      itemId={item.id}
      projects={projects}
      initial={{
        media: item.media,
        extraMedia: item.extraMedia,
        title: item.title,
        description: item.description,
        category: item.category,
        tags: item.tags,
        projectId: item.projectId,
      }}
    />
  );
}
