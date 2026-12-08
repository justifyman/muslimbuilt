"use client";

import { ChevronRight, FolderKanban, MessageSquare, MoreHorizontal, Pencil, Trash2 } from "@/components/icons";
import Link from "next/link";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { FollowBadge } from "@/components/shared/follow-badge";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VoteButtons } from "@/components/shared/vote-buttons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deletePost } from "@/lib/actions/posts";
import type { PostCardData } from "@/lib/queries/posts";
import { excerpt, formatCount } from "@/lib/utils";
import { LinkPreview, PostImages } from "./post-media";

export function PostMenu({ post, canEdit, canDelete }: { post: Pick<PostCardData, "id" | "title">; canEdit: boolean; canDelete: boolean }) {
  if (!canEdit && !canDelete) return null;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative z-10 rounded-full text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Post options">
          <MoreHorizontal />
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

/** Post actions: bare icons with their count, a soft circle behind them on hover. */
export const ACTION = "h-9 gap-1 rounded-full px-3 text-[14px] font-normal text-charcoal hover:bg-accent hover:text-foreground [&_svg:not([class*='size-'])]:size-[18px]";

/** Threads' topic glyph: a small cluster of dots before a topic's name. */
function TopicGlyph() {
  return (
    <svg viewBox="0 0 12 12" className="size-[11px] shrink-0" fill="currentColor" aria-hidden>
      <circle cx="3.6" cy="3.4" r="2.3" />
      <circle cx="8.7" cy="6" r="2.3" />
      <circle cx="3.6" cy="8.6" r="2.3" />
    </svg>
  );
}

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
  const preview = excerpt(post.body, 320);

  return (
    <article className="group/card relative flex gap-3 px-6 pt-4 pb-2">
      <div className="relative z-10 shrink-0 self-start">
        <Link href={`/u/${post.author.username}`} aria-label={post.author.displayName}>
          <UserAvatar user={post.author} className="size-9" />
        </Link>
        {!isAuthor && !post.authorFollowed ? <FollowBadge userId={post.author.id} name={post.author.displayName} loggedIn={!!viewerId} /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <header className="-mt-1 flex h-5 items-center gap-1.5 text-[15px] leading-5">
          <span className="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap">
            <Link href={`/u/${post.author.username}`} className="relative z-10 truncate font-semibold hover:underline">
              {post.author.username}
            </Link>
            {showCommunity ? (
              <>
                <ChevronRight className="size-2.5 shrink-0 text-muted-foreground" aria-hidden />
                <Link href={`/c/${post.community.slug}`} className="relative z-10 flex min-w-0 items-center gap-1 font-semibold text-link hover:underline">
                  <TopicGlyph />
                  <span className="truncate">{post.community.name}</span>
                </Link>
              </>
            ) : null}
            <TimeAgo date={post.createdAt} className="shrink-0 text-muted-foreground" />
          </span>
          <span className="relative z-10 ml-auto -mr-2 flex shrink-0 items-center">
            <PostMenu post={post} canEdit={isAuthor} canDelete={isAuthor || canModerate} />
          </span>
        </header>

        {/* The title link stretches over the whole post (after:inset-0), so a click anywhere that
            isn't another control opens it. */}
        <h2 className="mt-0.5 text-[15px] leading-[21px] font-semibold text-pretty">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:bg-muted/40">
            {post.title}
          </Link>
        </h2>
        {preview ? <p className="line-clamp-4 text-[15px] leading-[21px] whitespace-pre-line">{preview}</p> : null}

        {post.images.length ? (
          <div className="relative z-10 mt-2.5">
            <Link href={href} tabIndex={-1} aria-hidden>
              <PostImages images={post.images} />
            </Link>
          </div>
        ) : post.linkUrl ? (
          <div className="relative z-10 mt-2.5">
            <LinkPreview url={post.linkUrl} />
          </div>
        ) : null}

        {post.project || post.tags.length ? (
          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-muted-foreground">
            {post.project ? (
              <Link href={`/projects/${post.project.slug}`} className="relative z-10 inline-flex items-center gap-1.5 text-foreground hover:underline">
                <FolderKanban className="size-3.5" /> {post.project.title}
              </Link>
            ) : null}
            {post.tags.slice(0, 4).map((t) => (
              <Link key={t} href={`/search?q=${encodeURIComponent(`#${t}`)}`} className="relative z-10 hover:text-foreground hover:underline">
                #{t}
              </Link>
            ))}
          </p>
        ) : null}

        <footer className="relative z-10 mt-1 -ml-3 flex items-center">
          <VoteButtons id={post.id} kind="post" score={post.score} myVote={post.myVote} />
          <Button asChild variant="ghost" size="sm" className={ACTION}>
            <Link href={`${href}#comments`}>
              <MessageSquare />
              {post.commentCount ? formatCount(post.commentCount) : null}
              <span className="sr-only">{post.commentCount === 1 ? "comment" : "comments"}</span>
            </Link>
          </Button>
          <ShareButton path={href} title={post.title} variant="ghost" showLabel={false} className={ACTION} />
          <SaveButton type="post" id={post.id} saved={post.saved} variant="ghost" showLabel={false} className={ACTION} />
        </footer>
      </div>
    </article>
  );
}
