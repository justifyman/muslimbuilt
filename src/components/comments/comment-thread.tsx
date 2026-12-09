"use client";

import { MessageSquare, Minus, MoreHorizontal, Pencil, Plus, Trash2 } from "@/components/icons";
import Link from "next/link";
import { useState } from "react";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { Markdown } from "@/components/shared/markdown";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VoteButtons } from "@/components/shared/vote-buttons";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { CommentTarget } from "@/db/schema";
import { deleteComment } from "@/lib/actions/comments";
import type { CommentNode } from "@/lib/queries/comments";
import { cn } from "@/lib/utils";
import { CommentForm } from "./comment-form";

type Ctx = {
  targetType: CommentTarget;
  targetId: string;
  viewerId: string | null;
  ownerId: string;
  canModerate: boolean;
};

function countReplies(n: CommentNode): number {
  return n.replies.reduce((sum, r) => sum + 1 + countReplies(r), 0);
}

function Comment({ node, ctx, depth }: { node: CommentNode; ctx: Ctx; depth: number }) {
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const isAuthor = !!ctx.viewerId && node.author?.id === ctx.viewerId;
  const canDelete = !node.deleted && (isAuthor || ctx.canModerate);

  return (
    <div id={`comment-${node.id}`} className="scroll-mt-20">
      <div className="flex gap-3">
        <div className="flex flex-col items-center">
          {node.author ? (
            <Link href={`/u/${node.author.username}`} className="shrink-0">
              <UserAvatar user={node.author} className="size-8" />
            </Link>
          ) : (
            <span className="size-8 shrink-0 rounded-full bg-muted" />
          )}
          {!collapsed && node.replies.length ? (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="group mt-1 flex w-4 flex-1 flex-col items-center"
              aria-label="Collapse thread"
            >
              <span className="w-px flex-1 bg-border transition-colors group-hover:bg-primary/60" />
            </button>
          ) : null}
        </div>
        <div className="min-w-0 flex-1 pb-1">
          <div className="flex min-h-8 flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
            {node.author ? (
              <Link href={`/u/${node.author.username}`} className="font-bold text-foreground hover:underline">
                {node.author.displayName}
              </Link>
            ) : (
              <span>[deleted]</span>
            )}
            {node.author?.id === ctx.ownerId ? (
              <span className="rounded-full bg-secondary px-1.5 text-xs font-bold text-foreground">OP</span>
            ) : null}
            <span aria-hidden>·</span>
            <TimeAgo date={node.createdAt} />
            {node.editedAt ? <span>· edited</span> : null}
            {collapsed ? (
              <button type="button" onClick={() => setCollapsed(false)} className="ml-1 flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 hover:text-foreground">
                <Plus className="size-3" /> {countReplies(node) + 1} hidden
              </button>
            ) : null}
          </div>

          {!collapsed ? (
            <>
              {editing ? (
                <CommentForm
                  className="mt-2"
                  targetType={ctx.targetType}
                  targetId={ctx.targetId}
                  signedIn
                  autoFocus
                  editing={{ id: node.id, body: node.body }}
                  onDone={() => setEditing(false)}
                  onCancel={() => setEditing(false)}
                />
              ) : node.deleted ? (
                <p className="mt-1 text-[14px] text-muted-foreground italic">This comment was deleted.</p>
              ) : (
                <Markdown className="mt-0.5 text-[14px]">{node.body}</Markdown>
              )}

              {!node.deleted && !editing ? (
                <div className="mt-2 flex items-center gap-1">
                  <VoteButtons id={node.id} kind="comment" score={node.score} myVote={node.myVote} size="sm" />
                  <Button variant="ghost" size="sm" className="font-semibold text-muted-foreground" onClick={() => setReplying((r) => !r)}>
                    <MessageSquare /> Reply
                  </Button>
                  {node.replies.length ? (
                    <Button variant="ghost" size="sm" className="font-semibold text-muted-foreground" onClick={() => setCollapsed(true)}>
                      <Minus /> Collapse
                    </Button>
                  ) : null}
                  {isAuthor || canDelete ? (
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Comment options">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {isAuthor ? (
                          <DropdownMenuItem onSelect={() => setEditing(true)}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                        ) : null}
                        {canDelete ? (
                          <ConfirmAction
                            title="Delete this comment?"
                            description="Replies will stay visible under a deleted placeholder."
                            action={() => deleteComment(node.id)}
                            successMessage="Comment deleted"
                            trigger={
                              <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                                <Trash2 /> Delete
                              </DropdownMenuItem>
                            }
                          />
                        ) : null}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : null}
                </div>
              ) : null}

              {replying ? (
                <CommentForm
                  className="mt-2"
                  targetType={ctx.targetType}
                  targetId={ctx.targetId}
                  parentId={node.id}
                  signedIn={!!ctx.viewerId}
                  autoFocus
                  placeholder={`Reply to ${node.author?.displayName ?? "comment"}…`}
                  onDone={() => setReplying(false)}
                  onCancel={() => setReplying(false)}
                />
              ) : null}

              {node.replies.length ? (
                <div className={cn("mt-3 grid gap-4", depth >= 6 && "-ml-10")}>
                  {node.replies.map((r) => (
                    <Comment key={r.id} node={r} ctx={ctx} depth={depth + 1} />
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function CommentThread({ tree, ...ctx }: Ctx & { tree: CommentNode[] }) {
  if (!tree.length) {
    return <p className="py-8 text-center text-[14px] text-muted-foreground">No comments yet. Start the conversation.</p>;
  }
  return (
    <div className="grid gap-5">
      {tree.map((n) => (
        <Comment key={n.id} node={n} ctx={ctx} depth={0} />
      ))}
    </div>
  );
}
