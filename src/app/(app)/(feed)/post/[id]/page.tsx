import { FolderKanban, MessageSquare } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CommentsSection } from "@/components/comments/comments-section";
import { CommunityIcon } from "@/components/communities/community-icon";
import { PostMenu } from "@/components/feed/post-card";
import { ACTION, FLAIR } from "@/components/feed/post-styles";
import { LinkPreview, PostImages } from "@/components/feed/post-media";
import { PostTypeBadge } from "@/components/feed/post-type-badge";
import { AuthorCard } from "@/components/shared/author-card";
import { FollowButton } from "@/components/shared/follow-button";
import { Markdown } from "@/components/shared/markdown";
import { PageHeader } from "@/components/shared/page-header";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TagList } from "@/components/shared/tag-list";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VoteButtons } from "@/components/shared/vote-buttons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { POST_CHANNEL } from "@/lib/constants";
import { getCommentTree, type CommentSort } from "@/lib/queries/comments";
import { isPostCommunityModerator } from "@/lib/queries/communities";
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
    <div className="grid">
      <div className="-mx-4 flex h-16 items-center gap-3 border-b px-4">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="grid gap-3 pt-5">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="grid gap-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-64 w-full rounded-xl" />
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
  const viewerId = viewer?.id ?? null;
  const sort = (["top", "new", "old"].includes(sp.sort as string) ? sp.sort : "top") as CommentSort;
  // The post, the moderator check and the comments all key off the post id, so they load together.
  const [post, moderatesCommunity, comments] = await Promise.all([
    getPost(id, viewerId),
    viewer && viewer.role !== "admin" ? isPostCommunityModerator(id, viewer.id) : false,
    getCommentTree("post", id, viewerId, sort),
  ]);
  if (!post) notFound();

  const isAuthor = viewer?.id === post.author.id;
  const community = post.community;
  const canModerate = !!viewer && (viewer.role === "admin" || moderatesCommunity);

  return (
    <div className="grid">
      {/* Peerlist's post page: a header bar with a way back, then the author the way the feed shows
          them (hover card, follow chip, handle, channel, community, time) over the post itself. */}
      <PageHeader parent={{ label: `c/${community.slug}`, href: `/c/${community.slug}` }} title="Post" />
      <article className="pt-5">
        <header className="flex items-start gap-3">
          <AuthorCard user={post.author} following={post.authorFollowed} viewerId={viewerId}>
            <Link href={`/u/${post.author.username}`} className="shrink-0">
              <UserAvatar user={post.author} className="size-10" />
            </Link>
          </AuthorCard>
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <AuthorCard user={post.author} following={post.authorFollowed} viewerId={viewerId}>
                <Link href={`/u/${post.author.username}`} className="truncate text-[14px] leading-5 font-semibold text-foreground hover:underline">
                  {post.author.displayName}
                </Link>
              </AuthorCard>
              {viewerId && !isAuthor && !post.authorFollowed ? <FollowButton userId={post.author.id} following={false} tone="chip" /> : null}
            </div>
            <p className="flex min-w-0 items-center gap-1 text-[12px] leading-4 text-muted-foreground">
              <span className="truncate">@{post.author.username}</span>
              <span aria-hidden>•</span>
              <Link href={`/popular?type=${post.type}`} className="shrink-0 hover:text-foreground">
                #{POST_CHANNEL[post.type]}
              </Link>
              <span aria-hidden>•</span>
              <Link href={`/c/${community.slug}`} className="flex min-w-0 items-center gap-1 truncate hover:text-foreground">
                <CommunityIcon community={community} className="size-3.5 text-[6px]" />
                c/{community.slug}
              </Link>
              <span aria-hidden>•</span>
              <TimeAgo date={post.createdAt} className="shrink-0" />
              {post.editedAt ? <span className="shrink-0">· edited</span> : null}
            </p>
          </div>
          <PostMenu post={post} canEdit={isAuthor} canDelete={isAuthor || canModerate} />
        </header>

        <h1 className="mt-3 text-[24px] leading-[30px] font-bold text-pretty">{post.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={FLAIR}>
            <PostTypeBadge type={post.type} className="gap-1 text-[12px] font-semibold text-foreground [&_svg]:size-3" />
          </span>
          {post.project ? (
            <Link href={`/projects/${post.project.slug}`} className={`${FLAIR} hover:underline`}>
              <FolderKanban className="size-3" /> {post.project.title}
            </Link>
          ) : null}
        </div>

        {post.body ? <Markdown className="mt-3 text-[14px] leading-6">{post.body}</Markdown> : null}

        {post.images.length ? (
          <div className="mt-4">
            <PostImages images={post.images} full />
          </div>
        ) : null}
        {post.linkUrl ? (
          <div className="mt-4">
            <LinkPreview url={post.linkUrl} embed />
          </div>
        ) : null}

        <TagList tags={post.tags} className="mt-3" />

        <footer className="mt-4 flex flex-wrap items-center gap-2">
          <VoteButtons id={post.id} kind="post" score={post.score} myVote={post.myVote} variant="pill" />
          <Button asChild variant="ghost" size="sm" className={ACTION}>
            <a href="#comments">
              <MessageSquare /> {formatCount(post.commentCount)}
              <span className="sr-only">{post.commentCount === 1 ? "comment" : "comments"}</span>
            </a>
          </Button>
          <SaveButton type="post" id={post.id} saved={post.saved} variant="ghost" className={ACTION} />
          <ShareButton path={`/post/${post.id}`} title={post.title} variant="ghost" className={ACTION} />
        </footer>
      </article>

      <div className="pt-4">
        <CommentsSection
          targetType="post"
          targetId={post.id}
          ownerId={post.author.id}
          viewerId={viewer?.id ?? null}
          canModerate={canModerate}
          sort={sort}
          basePath={`/post/${post.id}`}
          data={comments}
        />
      </div>
    </div>
  );
}
