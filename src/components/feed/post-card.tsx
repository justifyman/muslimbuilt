"use client";

import { MessageCircle, MoreVertical, Package, Pencil, Trash2 } from "@/components/icons";
import Link from "next/link";
import { AuthorCard } from "@/components/shared/author-card";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { FollowButton } from "@/components/shared/follow-button";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VoteButtons } from "@/components/shared/vote-buttons";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { deletePost } from "@/lib/actions/posts";
import { POST_CHANNEL } from "@/lib/constants";
import type { PostCardData } from "@/lib/queries/posts";
import { cn, excerpt, formatCount } from "@/lib/utils";
import { LinkPreview, PostImages } from "./post-media";
import { ACTION, FLAIR } from "./post-styles";

export function PostMenu({ post, canEdit, canDelete }: { post: Pick<PostCardData, "id" | "title">; canEdit: boolean; canDelete: boolean }) {
  if (!canEdit && !canDelete) return null;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative z-10 -mt-1 -mr-2 size-8 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Post options">
          <MoreVertical className="size-[18px]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canEdit ? (
          <DropdownMenuItem asChild>
            <Link href={`/post/${post.id}/edit`}>
              <Pencil /> Edit post
            </Link>
          </DropdownMenuItem>
        ) : null}
        {canDelete ? (
          <ConfirmAction
            title="Delete this post?"
            description="The post and its comments will be permanently removed."
            action={() => deletePost(post.id)}
            successMessage="Post deleted"
            trigger={
              <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            }
          />
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * A forum post, laid out like a post in Peerlist's Scroll: the author's avatar beside their name (with a
 * small Follow), "@handle • #channel • c/community • 3h" under it, the title and a few lines of
 * text, its pictures or link, then the actions: the upvote, comments, save, and share at the end.
 * Resting on the avatar or name opens the author's hover card. The whole post opens it.
 */
export function PostCard({
  post,
  viewerId,
  showCommunity = true,
  canModerate = false,
}: {
  post: PostCardData;
  viewerId?: string | null;
  showCommunity?: boolean;
  canModerate?: boolean;
}) {
  const href = `/post/${post.id}`;
  const isAuthor = !!viewerId && viewerId === post.author.id;
  const preview = excerpt(post.body, 360);
  const profile = `/u/${post.author.username}`;

  return (
    <article className="group/card relative px-4 py-4 transition-colors hover:bg-hover">
      <div className="flex gap-3">
        <AuthorCard user={post.author} following={post.authorFollowed} viewerId={viewerId}>
          <Link href={profile} className="relative z-10 shrink-0 self-start rounded-full">
            <UserAvatar user={post.author} className="size-10" />
          </Link>
        </AuthorCard>

        <div className="min-w-0 flex-1">
          <header className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <AuthorCard user={post.author} following={post.authorFollowed} viewerId={viewerId}>
                  <Link href={profile} className="relative z-10 truncate text-[14px] leading-5 font-semibold text-foreground hover:underline">
                    {post.author.displayName}
                  </Link>
                </AuthorCard>
                {viewerId && !isAuthor && !post.authorFollowed ? (
                  <span className="relative z-10 shrink-0">
                    <FollowButton userId={post.author.id} following={false} tone="chip" />
                  </span>
                ) : null}
              </div>
              <p className="flex min-w-0 items-center gap-1 text-[12px] leading-4 text-muted-foreground">
                <span className="truncate">@{post.author.username}</span>
                <span aria-hidden>•</span>
                <Link href={`/popular?type=${post.type}`} className="relative z-10 shrink-0 hover:text-foreground">
                  #{POST_CHANNEL[post.type]}
                </Link>
                {showCommunity ? (
                  <span className="flex min-w-0 items-center gap-1 max-sm:hidden">
                    <span aria-hidden>•</span>
                    <Link href={`/c/${post.community.slug}`} className="relative z-10 truncate hover:text-foreground">
                      c/{post.community.slug}
                    </Link>
                  </span>
                ) : null}
                <span aria-hidden>•</span>
                <TimeAgo date={post.createdAt} className="shrink-0" />
              </p>
            </div>
            <PostMenu post={post} canEdit={isAuthor} canDelete={isAuthor || canModerate} />
          </header>

          {/* The title link stretches over the whole post (after:inset-0), so a click anywhere that
              isn't another control opens it. */}
          <h2 className="mt-3 text-[15px] leading-[22px] font-semibold text-pretty text-foreground">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {post.title}
            </Link>
          </h2>
          {preview ? <p className="mt-1 line-clamp-4 text-[14px] leading-[22px] whitespace-pre-line text-content">{preview}</p> : null}

          {post.images.length ? (
            <div className="relative z-10 mt-3">
              <Link href={href} tabIndex={-1} aria-hidden>
                <PostImages images={post.images} />
              </Link>
            </div>
          ) : post.linkUrl ? (
            <div className="relative z-10 mt-3">
              <LinkPreview url={post.linkUrl} />
            </div>
          ) : null}

          {post.project || post.tags.length ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {post.project ? (
                <Link href={`/projects/${post.project.slug}`} className={cn(FLAIR, "relative z-10 hover:text-foreground")}>
                  <Package className="size-3.5" /> {post.project.title}
                </Link>
              ) : null}
              {post.tags.slice(0, 3).map((t) => (
                <Link key={t} href={`/search?q=${encodeURIComponent(`#${t}`)}`} className="relative z-10 text-[13px] text-muted-foreground transition-colors hover:text-brand">
                  #{t}
                </Link>
              ))}
            </div>
          ) : null}

          <footer className="relative z-10 mt-2 flex items-center gap-4">
            <VoteButtons id={post.id} kind="post" score={post.score} myVote={post.myVote} />
            <Button asChild variant="ghost" size="sm" className={ACTION}>
              <Link href={`${href}#comments`}>
                <MessageCircle />
                <span className="font-mono text-[12px]">{formatCount(post.commentCount)}</span>
                <span className="sr-only">{post.commentCount === 1 ? "comment" : "comments"}</span>
              </Link>
            </Button>
            <SaveButton type="post" id={post.id} saved={post.saved} variant="ghost" showLabel={false} className={ACTION} />
            <ShareButton path={href} title={post.title} variant="ghost" showLabel={false} className={cn(ACTION, "ml-auto mr-[-8px]")} />
          </footer>
        </div>
      </div>
    </article>
  );
}
