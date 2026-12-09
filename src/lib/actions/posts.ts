"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { comments, communities, POST_TYPES, postVotes, posts, saves } from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { isCommunityModerator } from "@/lib/queries/communities";
import { getFeed, type FeedKind, type TopRange } from "@/lib/queries/posts";
import { canEditProject } from "@/lib/queries/projects";
import { fail, mediaSchema, optionalUrl, tagsField, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

const postSchema = z.object({
  communityId: z.string().min(1, "Choose a community"),
  type: z.enum(POST_TYPES),
  title: z.string().trim().min(3, "Give your post a title").max(300),
  body: z.string().trim().max(40000).default(""),
  images: z.array(mediaSchema).max(10).default([]),
  linkUrl: optionalUrl,
  tags: tagsField,
  projectId: z.string().optional().nullable(),
});

async function checkProject(projectId: string | null | undefined, userId: string) {
  if (!projectId) return null;
  return (await canEditProject(projectId, userId)) ? projectId : undefined;
}

export async function createPost(input: z.input<typeof postSchema>): Promise<ActionResult<{ id: string }>> {
  const viewer = await requireViewer("/submit");
  const v = validate(postSchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("post", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  const [community] = await db.select({ id: communities.id }).from(communities).where(eq(communities.id, d.communityId));
  if (!community) return fail("That community doesn't exist.", { communityId: "Choose a community" });
  const projectId = await checkProject(d.projectId, viewer.id);
  if (projectId === undefined) return fail("You can only link projects you work on.");

  const id = await db.transaction(async (tx) => {
    const [post] = await tx
      .insert(posts)
      .values({
        communityId: d.communityId,
        authorId: viewer.id,
        type: d.type,
        title: d.title,
        body: d.body,
        images: d.images,
        linkUrl: d.linkUrl,
        tags: d.tags,
        projectId,
        score: 1,
        upvotes: 1,
      })
      .returning({ id: posts.id });
    // Authors upvote their own posts, as on Reddit.
    await tx.insert(postVotes).values({ postId: post!.id, userId: viewer.id, value: 1 });
    return post!.id;
  });
  revalidatePath("/", "layout");
  return { ok: true, data: { id }, url: `/post/${id}` };
}

export async function updatePost(id: string, input: z.input<typeof postSchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [post] = await db.select({ authorId: posts.authorId }).from(posts).where(eq(posts.id, id));
  if (!post) return fail("That post no longer exists.");
  if (post.authorId !== viewer.id) return fail("You can only edit your own posts.");
  const v = validate(postSchema, input);
  if (!v.ok) return v;
  const d = v.data;
  const projectId = await checkProject(d.projectId, viewer.id);
  if (projectId === undefined) return fail("You can only link projects you work on.");

  await db
    .update(posts)
    .set({
      type: d.type,
      title: d.title,
      body: d.body,
      images: d.images,
      linkUrl: d.linkUrl,
      tags: d.tags,
      projectId,
      editedAt: new Date(),
    })
    .where(eq(posts.id, id));
  revalidatePath("/", "layout");
  return { ok: true, url: `/post/${id}` };
}

export async function deletePost(id: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [post] = await db
    .select({ authorId: posts.authorId, communityId: posts.communityId, slug: communities.slug })
    .from(posts)
    .innerJoin(communities, eq(communities.id, posts.communityId))
    .where(eq(posts.id, id));
  if (!post) return fail("That post no longer exists.");
  const allowed =
    post.authorId === viewer.id || viewer.role === "admin" || (await isCommunityModerator(post.communityId, viewer.id));
  if (!allowed) return fail("You don't have permission to delete this post.");

  await db.transaction(async (tx) => {
    await tx.delete(comments).where(and(eq(comments.targetType, "post"), eq(comments.targetId, id)));
    await tx.delete(saves).where(and(eq(saves.targetType, "post"), eq(saves.targetId, id)));
    await tx.delete(posts).where(eq(posts.id, id));
  });
  revalidatePath("/", "layout");
  return { ok: true, url: `/c/${post.slug}` };
}

export async function votePost(id: string, value: number): Promise<ActionResult<{ score: number; myVote: number }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to like.");
  // Likes only: anything but a like clears your vote (there are no downvotes any more).
  const v = value > 0 ? 1 : 0;
  const [exists] = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, id));
  if (!exists) return fail("That post no longer exists.");

  const score = await db.transaction(async (tx) => {
    if (v === 0) {
      await tx.delete(postVotes).where(and(eq(postVotes.postId, id), eq(postVotes.userId, viewer.id)));
    } else {
      await tx
        .insert(postVotes)
        .values({ postId: id, userId: viewer.id, value: v })
        .onConflictDoUpdate({ target: [postVotes.postId, postVotes.userId], set: { value: v } });
    }
    const [row] = await tx
      .update(posts)
      .set({
        upvotes: sql`(select count(*) from ${postVotes} where ${postVotes.postId} = ${id} and ${postVotes.value} > 0)::int`,
        downvotes: sql`(select count(*) from ${postVotes} where ${postVotes.postId} = ${id} and ${postVotes.value} < 0)::int`,
        score: sql`(select coalesce(sum(${postVotes.value}), 0) from ${postVotes} where ${postVotes.postId} = ${id})::int`,
      })
      .where(eq(posts.id, id))
      .returning({ score: posts.score });
    return row!.score;
  });
  return { ok: true, data: { score, myVote: v } };
}

const feedSchema = z.object({
  feed: z.enum(["home", "popular", "new", "following"]).optional(),
  communityId: z.string().optional(),
  authorId: z.string().optional(),
  projectId: z.string().optional(),
  type: z.enum(POST_TYPES).optional(),
  sort: z.enum(["hot", "new", "top"]).optional(),
  range: z.enum(["day", "week", "month", "year", "all"]).optional(),
  offset: z.number().int().min(0).max(10000),
});

export type LoadFeedInput = z.input<typeof feedSchema> & { feed?: FeedKind; range?: TopRange };

/** Next page of a feed, for infinite scrolling. */
export async function loadFeed(input: LoadFeedInput) {
  const parsed = feedSchema.safeParse(input);
  if (!parsed.success) return { posts: [], nextOffset: null };
  const viewer = await getViewer();
  return getFeed({ ...parsed.data, viewerId: viewer?.id ?? null });
}
