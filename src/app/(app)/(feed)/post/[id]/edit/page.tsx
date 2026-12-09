import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostForm } from "@/components/forms/post-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getAllCommunitiesLite } from "@/lib/queries/communities";
import { getPostForEdit } from "@/lib/queries/posts";
import { getUserProjectsLite } from "@/lib/queries/projects";

export const metadata: Metadata = { title: "Edit post" };

export default function EditPostPage({ params }: PageProps<"/post/[id]/edit">) {
  return (
    <>
      <PageHeader className="mb-6" title="Edit post" />
      <Suspense fallback={<FormSkeleton />}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}

async function EditForm({ params }: { params: PageProps<"/post/[id]/edit">["params"] }) {
  const { id } = await params;
  const viewer = await requireViewer(`/post/${id}/edit`);
  const post = await getPostForEdit(id);
  if (!post) notFound();
  if (post.authorId !== viewer.id) {
    return <EmptyState title="You can't edit this post" description="Only the author can edit a post." />;
  }
  const [communities, projects] = await Promise.all([getAllCommunitiesLite(), getUserProjectsLite(viewer.id)]);
  return (
    <PostForm
      postId={post.id}
      communities={communities}
      projects={projects}
      initial={{
        communityId: post.communityId,
        type: post.type,
        title: post.title,
        body: post.body,
        images: post.images,
        linkUrl: post.linkUrl ?? "",
        tags: post.tags,
        projectId: post.projectId,
      }}
    />
  );
}
