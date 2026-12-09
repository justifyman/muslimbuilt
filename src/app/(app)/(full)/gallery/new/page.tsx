import type { Metadata } from "next";
import { Suspense } from "react";
import { GalleryForm } from "@/components/forms/gallery-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getUserProjectsLite } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Share work" };

export default function NewGalleryItemPage({ searchParams }: PageProps<"/gallery/new">) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader className="mb-6" eyebrow="Gallery" title="Share your work" description="Artwork, photography, calligraphy, design, motion — show the community what you've made." />
      <Suspense fallback={<FormSkeleton />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/gallery/new">["searchParams"] }) {
  const [sp, viewer] = await Promise.all([searchParams, requireViewer("/gallery/new")]);
  const projects = await getUserProjectsLite(viewer.id);
  const preset = projects.find((p) => p.slug === sp.project);
  return (
    <GalleryForm
      projects={projects}
      initial={{ media: null, extraMedia: [], title: "", description: "", category: "", tags: [], projectId: preset?.id ?? null }}
    />
  );
}
