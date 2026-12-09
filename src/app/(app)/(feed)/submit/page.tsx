import type { Metadata } from "next";
import { Suspense } from "react";
import { PostForm } from "@/components/forms/post-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { POST_TYPES, type PostType } from "@/db/schema";
import { requireViewer } from "@/lib/auth";
import { getAllCommunitiesLite, getViewerCommunities } from "@/lib/queries/communities";
import { getUserProjectsLite } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Create a post" };

export default function SubmitPage({ searchParams }: PageProps<"/submit">) {
  return (
    <>
      <PageHeader className="mb-6" title="Create a post" description="Start a discussion, show your work, float an idea or ask the community." />
      <Suspense fallback={<FormSkeleton />}>
        <SubmitForm searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SubmitForm({ searchParams }: { searchParams: PageProps<"/submit">["searchParams"] }) {
  const sp = await searchParams;
  const viewer = await requireViewer("/submit");
  const [mine, all, projects] = await Promise.all([
    getViewerCommunities(viewer.id),
    getAllCommunitiesLite(),
    getUserProjectsLite(viewer.id),
  ]);
  // Joined communities first, then everything else.
  const joined = new Set(mine.map((c) => c.id));
  const communities = [...mine, ...all.filter((c) => !joined.has(c.id))];
  const preset = communities.find((c) => c.slug === sp.c);
  const type = POST_TYPES.includes(sp.type as PostType) ? (sp.type as PostType) : "discussion";
  const projectPreset = projects.find((p) => p.slug === sp.project);

  return (
    <PostForm
      communities={communities}
      projects={projects}
      initial={{
        communityId: preset?.id ?? "",
        type: projectPreset ? "project" : type,
        title: "",
        body: "",
        images: [],
        linkUrl: "",
        tags: [],
        projectId: projectPreset?.id ?? null,
      }}
    />
  );
}
