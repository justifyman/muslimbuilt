"use client";

import { FolderKanban, MessageSquare, MoreHorizontal, Pencil, Trash2 } from "@/components/icons";
import Link from "next/link";
import { CommunityIcon } from "@/components/communities/community-icon";
import { ConfirmAction } from "@/components/shared/confirm-action";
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
import { cn, excerpt, formatCount } from "@/lib/utils";
import { LinkPreview, PostImages } from "./post-media";
import { PostTypeBadge } from "./post-type-badge";

export function PostMenu({ post, canEdit, canDelete }: { post: Pick<PostCardData, "id" | "title">; canEdit: boolean; canDelete: boolean }) {
  if (!canEdit && !canDelete) return null;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative z-10 text-muted-foreground" aria-label="Post options">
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

/** Footer actions: large neutral pills, Reddit-style. */
export const ACTION = "h-9 gap-2 px-3.5 text-sm font-semibold text-foreground hover:bg-border/70";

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
  const preview = excerpt(post.body, 260);

  return (
    <article className="group/card relative rounded-md px-3 py-4 transition-colors hover:bg-muted/50">
      <header className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex min-w-0 flex-1 items-center gap-x-1.5 overflow-hidden whitespace-nowrap">
          {showCommunity ? (
            <Link href={`/c/${post.community.slug}`} className="relative z-10 flex min-w-0 items-center gap-2 font-semibold text-foreground hover:underline">
              <CommunityIcon community={post.community} className="size-6 shrink-0 text-[9px]" />
              <span className="truncate">c/{post.community.slug}</span>
            </Link>
          ) : null}
          <span className={cn("items-center gap-1.5", showCommunity ? "hidden sm:flex" : "flex")}>
            {showCommunity ? <span aria-hidden>·</span> : null}
            <Link href={`/u/${post.author.username}`} className="relative z-10 flex items-center gap-2 hover:text-foreground hover:underline">
              {!showCommunity ? <UserAvatar user={post.author} className="size-6 text-[9px]" /> : null}
              <span className={cn(!showCommunity && "font-semibold text-foreground")}>{post.author.displayName}</span>
            </Link>
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden>·</span>
            <TimeAgo date={post.createdAt} />
          </span>
        </span>
        <span className="relative z-10 flex shrink-0 items-center gap-1">
          <PostTypeBadge type={post.type} />
          <PostMenu post={post} canEdit={isAuthor} canDelete={isAuthor || canModerate} />
        </span>
      </header>

      {/* The title link stretches over the whole card (after:inset-0), so a click
          anywhere that isn't another control opens the post. */}
      <h2 className="mt-2 text-lg leading-snug font-semibold text-pretty">
        <Link href={href} className="after:absolute after:inset-0 after:rounded-md after:content-[''] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50">
          {post.title}
        </Link>
      </h2>
      {preview ? <p className="mt-1 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">{preview}</p> : null}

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

      {post.project ? (
        <Link
          href={`/projects/${post.project.slug}`}
          className="relative z-10 mt-3 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted"
        >
          <FolderKanban className="size-4 text-muted-foreground" /> {post.project.title}
        </Link>
      ) : null}

      {post.tags.length ? (
        <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-1">
          {post.tags.slice(0, 5).map((t) => (
            <Link key={t} href={`/search?q=${encodeURIComponent(`#${t}`)}`} className="relative z-10 text-[15px] text-primary hover:underline">
              #{t}
            </Link>
          ))}
        </div>
      ) : null}

      <footer className="relative z-10 mt-3 flex flex-wrap items-center gap-2">
        <VoteButtons id={post.id} kind="post" score={post.score} myVote={post.myVote} />
        <Button asChild variant="secondary" size="sm" className={ACTION}>
          <Link href={`${href}#comments`}>
            <MessageSquare />
            {formatCount(post.commentCount)}
            <span className="sr-only">{post.commentCount === 1 ? "comment" : "comments"}</span>
          </Link>
        </Button>
        <SaveButton type="post" id={post.id} saved={post.saved} variant="secondary" className={ACTION} />
        <ShareButton path={href} title={post.title} variant="secondary" className={cn(ACTION, "hidden sm:inline-flex")} />
      </footer>
    </article>
  );
}
