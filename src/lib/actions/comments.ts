"use server";

import { and, eq, isNull, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { COMMENT_TARGETS, comments, commentVotes, galleryItems, posts, projects, type CommentTarget } from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { isCommunityModerator } from "@/lib/queries/communities";
import { excerpt } from "@/lib/utils";
import { fail, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

type TargetInfo = { ownerId: string; title: string; link: string; communityId?: string };

async function getTarget(type: CommentTarget, id: string): Promise<TargetInfo | null> {
  if (type === "post") {
    const [p] = await db
      .select({ ownerId: posts.authorId, title: posts.title, communityId: posts.communityId })
      .from(posts)
      .where(eq(posts.id, id));
    return p ? { ...p, link: `/post/${id}` } : null;
  }
  if (type === "project") {
    const [p] = await db
      .select({ ownerId: projects.ownerId, title: projects.title, slug: projects.slug })
      .from(projects)
      .where(eq(projects.id, id));
    return p ? { ownerId: p.ownerId, title: p.title, link: `/projects/${p.slug}` } : null;
  }
  const [g] = await db
    .select({ ownerId: galleryItems.authorId, title: galleryItems.title })
    .from(galleryItems)
    .where(eq(galleryItems.id, id));
  return g ? { ...g, link: `/gallery/${id}` } : null;
}

async function syncCommentCount(type: CommentTarget, id: string) {
  const count = sql`(select count(*) from ${comments} where ${comments.targetType} = ${type} and ${comments.targetId} = ${id} and ${comments.deletedAt} is null)::int`;
  if (type === "post") await db.update(posts).set({ commentCount: count }).where(eq(posts.id, id));
  else if (type === "project") await db.update(projects).set({ commentCount: count }).where(eq(projects.id, id));
  else await db.update(galleryItems).set({ commentCount: count }).where(eq(galleryItems.id, id));
}

const commentSchema = z.object({
  targetType: z.enum(COMMENT_TARGETS),
  targetId: z.string().min(1),
  parentId: z.string().optional().nullable(),
  body: z.string().trim().min(1, "Write something first").max(10000),
});

export async function addComment(input: z.input<typeof commentSchema>): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to comment.");
  const v = validate(commentSchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("comment", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;

  const target = await getTarget(d.targetType, d.targetId);
  if (!target) return fail("This item no longer exists.");

  let parentAuthor: string | null = null;
  if (d.parentId) {
    const [parent] = await db
      .select({ authorId: comments.authorId, targetId: comments.targetId, targetType: comments.targetType, deletedAt: comments.deletedAt })
      .from(comments)
      .where(eq(comments.id, d.parentId));
    if (!parent || parent.targetId !== d.targetId || parent.targetType !== d.targetType) {
      return fail("The comment you're replying to no longer exists.");
    }
    parentAuthor = parent.deletedAt ? null : parent.authorId;
  }

  const [row] = await db
    .insert(comments)
    .values({
      targetType: d.targetType,
      targetId: d.targetId,
      parentId: d.parentId ?? null,
      authorId: viewer.id,
      body: d.body,
      score: 1,
    })
    .returning({ id: comments.id });
  await db.insert(commentVotes).values({ commentId: row!.id, userId: viewer.id, value: 1 });
  await syncCommentCount(d.targetType, d.targetId);

  const link = `${target.link}#comment-${row!.id}`;
  if (parentAuthor) {
    await notify({ userId: parentAuthor, actorId: viewer.id, type: "reply", subject: target.title, excerpt: excerpt(d.body, 200), link });
  }
  if (target.ownerId !== parentAuthor) {
    await notify({ userId: target.ownerId, actorId: viewer.id, type: "comment", subject: target.title, excerpt: excerpt(d.body, 200), link });
  }
  refresh();
  return { ok: true, data: { id: row!.id } };
}

export async function editComment(id: string, body: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const text = body.trim();
  if (!text) return fail("Comment can't be empty.");
  if (text.length > 10000) return fail("Comment is too long.");
  const updated = await db
    .update(comments)
    .set({ body: text, editedAt: new Date() })
    .where(and(eq(comments.id, id), eq(comments.authorId, viewer.id), isNull(comments.deletedAt)))
    .returning({ id: comments.id });
  if (!updated.length) return fail("You can only edit your own comments.");
  refresh();
  return { ok: true };
}

export async function deleteComment(id: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [c] = await db
    .select({ authorId: comments.authorId, targetType: comments.targetType, targetId: comments.targetId })
    .from(comments)
    .where(eq(comments.id, id));
  if (!c) return fail("That comment no longer exists.");

  let allowed = c.authorId === viewer.id || viewer.role === "admin";
  if (!allowed) {
    const target = await getTarget(c.targetType, c.targetId);
    allowed = target?.ownerId === viewer.id || (!!target?.communityId && (await isCommunityModerator(target.communityId, viewer.id)));
  }
  if (!allowed) return fail("You can't delete this comment.");

  await db.update(comments).set({ deletedAt: new Date(), body: "" }).where(eq(comments.id, id));
  await syncCommentCount(c.targetType, c.targetId);
  refresh();
  return { ok: true };
}

export async function voteComment(id: string, value: number): Promise<ActionResult<{ score: number; myVote: number }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to like.");
  // Likes only: anything but a like clears your vote (there are no downvotes any more).
  const v = value > 0 ? 1 : 0;
  const [exists] = await db.select({ id: comments.id }).from(comments).where(eq(comments.id, id));
  if (!exists) return fail("That comment no longer exists.");
  if (v === 0) {
    await db.delete(commentVotes).where(and(eq(commentVotes.commentId, id), eq(commentVotes.userId, viewer.id)));
  } else {
    await db
      .insert(commentVotes)
      .values({ commentId: id, userId: viewer.id, value: v })
      .onConflictDoUpdate({ target: [commentVotes.commentId, commentVotes.userId], set: { value: v } });
  }
  const [row] = await db
    .update(comments)
    .set({ score: sql`(select coalesce(sum(${commentVotes.value}), 0) from ${commentVotes} where ${commentVotes.commentId} = ${id})::int` })
    .where(eq(comments.id, id))
    .returning({ score: comments.score });
  return { ok: true, data: { score: row!.score, myVote: v } };
}
