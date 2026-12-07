"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import {
  collectionItems,
  collections,
  comments,
  GALLERY_CATEGORIES,
  galleryItems,
  galleryLikes,
  saves,
} from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { listGallery } from "@/lib/queries/gallery";
import { canEditProject } from "@/lib/queries/projects";
import { fail, mediaSchema, tagsField, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

const gallerySchema = z.object({
  title: z.string().trim().min(2, "Give your work a title").max(120),
  description: z.string().trim().max(5000).default(""),
  category: z.enum(GALLERY_CATEGORIES, { error: "Choose a category" }),
  media: mediaSchema,
  extraMedia: z.array(mediaSchema).max(9).default([]),
  tags: tagsField,
  projectId: z.string().optional().nullable(),
});

export async function createGalleryItem(input: z.input<typeof gallerySchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/gallery/new");
  const v = validate(gallerySchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("gallery", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  if (d.projectId && !(await canEditProject(d.projectId, viewer.id))) return fail("You can only link projects you work on.");
  const [item] = await db
    .insert(galleryItems)
    .values({
      authorId: viewer.id,
      title: d.title,
      description: d.description,
      category: d.category,
      media: d.media,
      extraMedia: d.extraMedia,
      tags: d.tags,
      projectId: d.projectId || null,
    })
    .returning({ id: galleryItems.id });
  revalidatePath("/", "layout");
  return { ok: true, url: `/gallery/${item!.id}` };
}

export async function updateGalleryItem(id: string, input: z.input<typeof gallerySchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [item] = await db.select({ authorId: galleryItems.authorId }).from(galleryItems).where(eq(galleryItems.id, id));
  if (!item) return fail("That post no longer exists.");
  if (item.authorId !== viewer.id) return fail("You can only edit your own work.");
  const v = validate(gallerySchema, input);
  if (!v.ok) return v;
  const d = v.data;
  if (d.projectId && !(await canEditProject(d.projectId, viewer.id))) return fail("You can only link projects you work on.");
  await db
    .update(galleryItems)
    .set({
      title: d.title,
      description: d.description,
      category: d.category,
      media: d.media,
      extraMedia: d.extraMedia,
      tags: d.tags,
      projectId: d.projectId || null,
      updatedAt: new Date(),
    })
    .where(eq(galleryItems.id, id));
  revalidatePath("/", "layout");
  return { ok: true, url: `/gallery/${id}` };
}

export async function deleteGalleryItem(id: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [item] = await db.select({ authorId: galleryItems.authorId }).from(galleryItems).where(eq(galleryItems.id, id));
  if (!item) return fail("That post no longer exists.");
  if (item.authorId !== viewer.id && viewer.role !== "admin") return fail("You can only delete your own work.");
  await db.transaction(async (tx) => {
    await tx.delete(comments).where(and(eq(comments.targetType, "gallery"), eq(comments.targetId, id)));
    await tx.delete(saves).where(and(eq(saves.targetType, "gallery"), eq(saves.targetId, id)));
    await tx.delete(galleryItems).where(eq(galleryItems.id, id));
  });
  revalidatePath("/", "layout");
  return { ok: true, url: `/u/${viewer.username}?tab=gallery` };
}

export async function toggleGalleryLike(id: string): Promise<ActionResult<{ liked: boolean; count: number }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to like work.");
  const [item] = await db
    .select({ authorId: galleryItems.authorId, title: galleryItems.title })
    .from(galleryItems)
    .where(eq(galleryItems.id, id));
  if (!item) return fail("That post no longer exists.");
  const removed = await db
    .delete(galleryLikes)
    .where(and(eq(galleryLikes.itemId, id), eq(galleryLikes.userId, viewer.id)))
    .returning();
  const liked = !removed.length;
  if (liked) await db.insert(galleryLikes).values({ itemId: id, userId: viewer.id }).onConflictDoNothing();
  const [row] = await db
    .update(galleryItems)
    .set({ likeCount: sql`(select count(*) from ${galleryLikes} where ${galleryLikes.itemId} = ${id})::int` })
    .where(eq(galleryItems.id, id))
    .returning({ count: galleryItems.likeCount });
  if (liked) await notify({ userId: item.authorId, actorId: viewer.id, type: "like", subject: item.title, link: `/gallery/${id}` });
  return { ok: true, data: { liked, count: row!.count } };
}

const loadSchema = z.object({
  category: z.enum(GALLERY_CATEGORIES).optional(),
  q: z.string().max(100).optional(),
  tag: z.string().max(40).optional(),
  authorId: z.string().optional(),
  collectionId: z.string().optional(),
  sort: z.enum(["trending", "new", "top"]).optional(),
  offset: z.number().int().min(0).max(10000),
});

export async function loadGallery(input: z.input<typeof loadSchema>) {
  const parsed = loadSchema.safeParse(input);
  if (!parsed.success) return { items: [], nextOffset: null };
  const viewer = await getViewer();
  if (parsed.data.collectionId) {
    // Private collections are only readable by their owner.
    const [c] = await db
      .select({ userId: collections.userId, isPrivate: collections.isPrivate })
      .from(collections)
      .where(eq(collections.id, parsed.data.collectionId));
    if (!c || (c.isPrivate && c.userId !== viewer?.id)) return { items: [], nextOffset: null };
  }
  return listGallery({ ...parsed.data, viewerId: viewer?.id ?? null });
}

// ─── Collections ─────────────────────────────────────────────────────────────

const collectionSchema = z.object({
  name: z.string().trim().min(1, "Name your collection").max(60),
  description: z.string().trim().max(300).default(""),
  isPrivate: z.boolean().default(false),
});

export async function createCollection(
  input: z.input<typeof collectionSchema>,
  addItemId?: string,
): Promise<ActionResult<{ id: string; name: string }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to create collections.");
  const v = validate(collectionSchema, input);
  if (!v.ok) return v;
  const [c] = await db
    .insert(collections)
    .values({ userId: viewer.id, ...v.data })
    .returning({ id: collections.id, name: collections.name });
  if (addItemId) {
    const [item] = await db.select({ id: galleryItems.id }).from(galleryItems).where(eq(galleryItems.id, addItemId));
    if (item) await db.insert(collectionItems).values({ collectionId: c!.id, itemId: addItemId }).onConflictDoNothing();
  }
  return { ok: true, data: c! };
}

export async function toggleCollectionItem(collectionId: string, itemId: string): Promise<ActionResult<{ added: boolean }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to save to collections.");
  const [c] = await db
    .select({ userId: collections.userId })
    .from(collections)
    .where(eq(collections.id, collectionId));
  if (!c || c.userId !== viewer.id) return fail("That collection isn't yours.");
  const [item] = await db.select({ id: galleryItems.id }).from(galleryItems).where(eq(galleryItems.id, itemId));
  if (!item) return fail("That post no longer exists.");
  const removed = await db
    .delete(collectionItems)
    .where(and(eq(collectionItems.collectionId, collectionId), eq(collectionItems.itemId, itemId)))
    .returning();
  if (!removed.length) await db.insert(collectionItems).values({ collectionId, itemId }).onConflictDoNothing();
  return { ok: true, data: { added: !removed.length } };
}

export async function updateCollection(id: string, input: z.input<typeof collectionSchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  const v = validate(collectionSchema, input);
  if (!v.ok) return v;
  const updated = await db
    .update(collections)
    .set(v.data)
    .where(and(eq(collections.id, id), eq(collections.userId, viewer.id)))
    .returning({ id: collections.id });
  if (!updated.length) return fail("That collection isn't yours.");
  refresh();
  return { ok: true };
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const deleted = await db
    .delete(collections)
    .where(and(eq(collections.id, id), eq(collections.userId, viewer.id)))
    .returning({ id: collections.id });
  if (!deleted.length) return fail("That collection isn't yours.");
  revalidatePath("/", "layout");
  return { ok: true, url: "/saved?tab=collections" };
}
