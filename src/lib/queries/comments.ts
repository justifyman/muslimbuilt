import "server-only";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, commentVotes, users, type CommentTarget } from "@/db/schema";
import { ref, type UserRef, userRefColumns } from "./shared";

export type CommentNode = {
  id: string;
  parentId: string | null;
  body: string;
  score: number;
  createdAt: Date;
  editedAt: Date | null;
  deleted: boolean;
  author: UserRef | null;
  myVote: number;
  replies: CommentNode[];
};

export type CommentSort = "top" | "new" | "old";

export async function getCommentTree(
  targetType: CommentTarget,
  targetId: string,
  viewerId: string | null,
  sort: CommentSort = "top",
): Promise<{ tree: CommentNode[]; total: number }> {
  const rows = await db
    .select({
      id: comments.id,
      parentId: comments.parentId,
      body: comments.body,
      score: comments.score,
      createdAt: comments.createdAt,
      editedAt: comments.editedAt,
      deletedAt: comments.deletedAt,
      author: userRefColumns,
      myVote: viewerId
        ? sql<number>`coalesce((select ${commentVotes.value} from ${commentVotes} where ${commentVotes.commentId} = ${ref(comments.id)} and ${commentVotes.userId} = ${viewerId}), 0)::int`
        : sql<number>`0`,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.authorId))
    .where(and(eq(comments.targetType, targetType), eq(comments.targetId, targetId)))
    .orderBy(asc(comments.createdAt))
    .limit(1000);

  const byId = new Map<string, CommentNode>();
  for (const r of rows) {
    const deleted = !!r.deletedAt;
    byId.set(r.id, {
      id: r.id,
      parentId: r.parentId,
      body: deleted ? "" : r.body,
      score: r.score,
      createdAt: r.createdAt,
      editedAt: r.editedAt,
      deleted,
      author: deleted ? null : r.author,
      myVote: Number(r.myVote),
      replies: [],
    });
  }

  const roots: CommentNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) parent.replies.push(node);
    else roots.push(node);
  }

  const cmp = (a: CommentNode, b: CommentNode) =>
    sort === "new"
      ? b.createdAt.getTime() - a.createdAt.getTime()
      : sort === "old"
        ? a.createdAt.getTime() - b.createdAt.getTime()
        : b.score - a.score || a.createdAt.getTime() - b.createdAt.getTime();

  // Drop deleted comments that have no surviving replies, then sort each level.
  const prune = (nodes: CommentNode[]): CommentNode[] =>
    nodes
      .map((n) => ({ ...n, replies: prune(n.replies) }))
      .filter((n) => !n.deleted || n.replies.length > 0)
      .sort(cmp);

  const tree = prune(roots);
  const total = rows.filter((r) => !r.deletedAt).length;
  return { tree, total };
}
