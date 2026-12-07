import { ArrowLeft, FolderKanban, MessageSquare } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CommentsSection } from "@/components/comments/comments-section";
import { CommunityIcon } from "@/components/communities/community-icon";
import { ACTION, PostMenu } from "@/components/feed/post-card";
import { LinkPreview, PostImages } from "@/components/feed/post-media";
import { PostTypeBadge } from "@/components/feed/post-type-badge";
import { Markdown } from "@/components/shared/markdown";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TagList } from "@/components/shared/tag-list";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VoteButtons } from "@/components/shared/vote-buttons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import type { CommentSort } from "@/lib/queries/comments";
import { isCommunityModerator } from "@/lib/queries/communities";
import { getPost } from "@/lib/queries/posts";
import { excerpt, formatCount } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/post/[id]">): Promise<Metadata> {
  const { id } = await params;
  const post = await getPost(id, null);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: excerpt(post.body, 160) || `A ${post.type} in c/${post.community.slug}`,
    openGraph: post.images[0] ? { images: [post.images[0].url] } : undefined,
  };
}

export default function PostPage({ params, searchParams }: PageProps<"/post/[id]">) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function PostSkeleton() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-5 w-40" />
      <div className="grid gap-3 rounded-md border bg-card p-6">
        <Skeleton className="h-4 w-60" />
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-64 w-full rounded-md" />
      </div>
    </div>
  );
}

async function PostView({
  params,
  searchParams,
}: {
  params: PageProps<"/post/[id]">["params"];
  searchParams: PageProps<"/post/[id]">["searchParams"];
}) {
  const [{ id }, sp, viewer] = await Promise.all([params, searchParams, getViewer()]);
  const post = await getPost(id, viewer?.id ?? null);
  if (!post) notFound();

  const isAuthor = viewer?.id === post.author.id;
  const canModerate = !!viewer && (viewer.role === "admin" || (await isCommunityModerator(post.community.id, viewer.id)));
  const sort = (["top", "new", "old"].includes(sp.sort as string) ? sp.sort : "top") as CommentSort;

  return (
    <div className="grid gap-4">
      <Link href={`/c/${post.community.slug}`} className="flex w-fit items-center gap-2 text-[15px] font-semibold hover:underline">
        <ArrowLeft className="size-4" /> c/{post.community.slug}
      </Link>

      <article className="px-1 sm:px-2">
        <header className="flex items-center gap-3">
          <Link href={`/u/${post.author.username}`}>
            <UserAvatar user={post.author} className="size-10" />
          </Link>
          <div className="min-w-0 flex-1 text-[15px]">
            <div className="flex flex-wrap items-center gap-x-1.5">
              <Link href={`/u/${post.author.username}`} className="font-bold hover:underline">
                {post.author.displayName}
              </Link>
              <span className="text-muted-foreground">in</span>
              <Link href={`/c/${post.community.slug}`} className="flex items-center gap-1.5 font-semibold hover:underline">
                <CommunityIcon community={post.community} className="size-5 text-[8px]" />
                {post.community.name}
              </Link>
            </div>
            <div className="text-sm text-muted-foreground">
              @{post.author.username} · <TimeAgo date={post.createdAt} />
              {post.editedAt ? " · edited" : ""}
            </div>
          </div>
          <PostTypeBadge type={post.type} />
          <PostMenu post={post} canEdit={isAuthor} canDelete={isAuthor || canModerate} />
        </header>

        <h1 className="mt-5 text-2xl leading-tight font-bold tracking-tight sm:text-[1.75rem]">{post.title}</h1>

        {post.body ? <Markdown className="mt-4">{post.body}</Markdown> : null}

        {post.images.length ? (
          <div className="mt-5">
            <PostImages images={post.images} full />
          </div>
        ) : null}
        {post.linkUrl ? (
          <div className="mt-5">
            <LinkPreview url={post.linkUrl} embed />
          </div>
        ) : null}

        {post.project ? (
          <Link
            href={`/projects/${post.project.slug}`}
            className="mt-5 flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted"
          >
            <span className="grid size-9 place-items-center rounded-md bg-muted">
              <FolderKanban className="size-4" />
            </span>
            <span className="text-[15px]">
              <span className="block text-sm text-muted-foreground">Part of the project</span>
              <span className="font-bold">{post.project.title}</span>
            </span>
          </Link>
        ) : null}

        <TagList tags={post.tags} className="mt-5" />

        <footer className="mt-5 flex flex-wrap items-center gap-2">
          <VoteButtons id={post.id} kind="post" score={post.score} myVote={post.myVote} />
          <Button asChild variant="secondary" size="sm" className={ACTION}>
            <a href="#comments">
              <MessageSquare /> {formatCount(post.commentCount)}
              <span className="sr-only">{post.commentCount === 1 ? "comment" : "comments"}</span>
            </a>
          </Button>
          <SaveButton type="post" id={post.id} saved={post.saved} variant="secondary" className={ACTION} />
          <ShareButton path={`/post/${post.id}`} title={post.title} variant="secondary" className={ACTION} />
        </footer>
      </article>

      <div className="border-t px-1 pt-6 sm:px-2">
        <CommentsSection
          targetType="post"
          targetId={post.id}
          ownerId={post.author.id}
          viewerId={viewer?.id ?? null}
          canModerate={canModerate}
          sort={sort}
          basePath={`/post/${post.id}`}
        />
      </div>
    </div>
  );
}
