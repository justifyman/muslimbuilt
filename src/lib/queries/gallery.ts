import "server-only";
import { and, desc, eq, ilike, inArray, ne, notInArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  collectionItems,
  collections,
  follows,
  galleryItems,
  galleryLikes,
  projects,
  users,
  type GalleryCategory,
  type Media,
} from "@/db/schema";
import { likePattern, ref, savedByViewer, type UserRef, userRefColumns } from "./shared";

export type GalleryCardData = {
  id: string;
  title: string;
  category: GalleryCategory;
  media: Media;
  likeCount: number;
  commentCount: number;
  createdAt: Date;
  author: UserRef;
  liked: boolean;
  saved: boolean;
};

function galleryColumns(viewerId: string | null) {
  return {
    id: galleryItems.id,
    title: galleryItems.title,
    category: galleryItems.category,
    media: galleryItems.media,
    likeCount: galleryItems.likeCount,
    commentCount: galleryItems.commentCount,
    createdAt: galleryItems.createdAt,
    author: userRefColumns,
    liked: viewerId
      ? sql<boolean>`exists(select 1 from ${galleryLikes} where ${galleryLikes.itemId} = ${ref(galleryItems.id)} and ${galleryLikes.userId} = ${viewerId})`
      : sql<boolean>`false`,
    saved: savedByViewer("gallery", galleryItems.id, viewerId),
  };
}

export type GallerySort = "trending" | "new" | "top";

const TRENDING = sql`((${galleryItems.likeCount} * 2 + ${galleryItems.commentCount} * 3 + ${galleryItems.saveCount} * 3 + 1) / power(extract(epoch from (now() - ${galleryItems.createdAt})) / 3600 + 2, 1.2))`;

export type GalleryQuery = {
  viewerId: string | null;
  category?: GalleryCategory;
  q?: string;
  tag?: string;
  authorId?: string;
  projectId?: string;
  collectionId?: string;
  excludeId?: string;
  excludeIds?: string[];
  /** Only work by people this user follows. */
  followedBy?: string;
  ids?: string[];
  sort?: GallerySort;
  offset?: number;
  limit?: number;
};

export async function listGallery(opts: GalleryQuery): Promise<{ items: GalleryCardData[]; nextOffset: number | null }> {
  const { offset = 0, limit = 30 } = opts;
  const where: SQL[] = [];
  if (opts.category) where.push(eq(galleryItems.category, opts.category));
  if (opts.authorId) where.push(eq(galleryItems.authorId, opts.authorId));
  if (opts.projectId) where.push(eq(galleryItems.projectId, opts.projectId));
  if (opts.excludeId) where.push(ne(galleryItems.id, opts.excludeId));
  if (opts.excludeIds?.length) where.push(notInArray(galleryItems.id, opts.excludeIds));
  if (opts.followedBy) {
    where.push(sql`${galleryItems.authorId} in (select ${follows.followingId} from ${follows} where ${follows.followerId} = ${opts.followedBy})`);
  }
  if (opts.ids) where.push(opts.ids.length ? inArray(galleryItems.id, opts.ids) : sql`false`);
  if (opts.tag) where.push(sql`${opts.tag} = any(${galleryItems.tags})`);
  if (opts.collectionId) {
    where.push(
      sql`${galleryItems.id} in (select ${collectionItems.itemId} from ${collectionItems} where ${collectionItems.collectionId} = ${opts.collectionId})`,
    );
  }
  if (opts.q) {
    const p = likePattern(opts.q);
    where.push(
      or(
        ilike(galleryItems.title, p),
        ilike(galleryItems.description, p),
        sql`exists(select 1 from unnest(${galleryItems.tags}) t where t ilike ${p})`,
      )!,
    );
  }
  const order =
    opts.sort === "new"
      ? [desc(galleryItems.createdAt)]
      : opts.sort === "top"
        ? [desc(galleryItems.likeCount), desc(galleryItems.createdAt)]
        : [desc(TRENDING), desc(galleryItems.createdAt)];

  const rows = await db
    .select(galleryColumns(opts.viewerId))
    .from(galleryItems)
    .innerJoin(users, eq(users.id, galleryItems.authorId))
    .where(and(...where))
    .orderBy(...order)
    .limit(limit + 1)
    .offset(offset);
  return { items: rows.slice(0, limit), nextOffset: rows.length > limit ? offset + limit : null };
}

export async function getGalleryItem(id: string, viewerId: string | null) {
  const [row] = await db
    .select({
      ...galleryColumns(viewerId),
      description: galleryItems.description,
      extraMedia: galleryItems.extraMedia,
      tags: galleryItems.tags,
      saveCount: galleryItems.saveCount,
      authorId: galleryItems.authorId,
      authorBio: users.headline,
      projectId: galleryItems.projectId,
      project: { slug: projects.slug, title: projects.title },
    })
    .from(galleryItems)
    .innerJoin(users, eq(users.id, galleryItems.authorId))
    .leftJoin(projects, eq(projects.id, galleryItems.projectId))
    .where(eq(galleryItems.id, id))
    .limit(1);
  if (!row) return null;
  return { ...row, project: row.project?.slug ? row.project : null };
}

/** Featured gallery posts for the discovery sidebar: the most appreciated recent work. */
export async function getFeaturedGallery(limit = 2) {
  return db
    .select({ id: galleryItems.id, title: galleryItems.title, media: galleryItems.media, authorName: users.displayName })
    .from(galleryItems)
    .innerJoin(users, eq(users.id, galleryItems.authorId))
    .where(sql`${galleryItems.media}->>'type' is distinct from 'video'`)
    .orderBy(desc(TRENDING))
    .limit(limit);
}

export async function getViewerCollections(viewerId: string, itemId?: string) {
  return db
    .select({
      id: collections.id,
      name: collections.name,
      isPrivate: collections.isPrivate,
      count: sql<number>`(select count(*) from ${collectionItems} where ${collectionItems.collectionId} = ${ref(collections.id)})::int`,
      hasItem: itemId
        ? sql<boolean>`exists(select 1 from ${collectionItems} where ${collectionItems.collectionId} = ${ref(collections.id)} and ${collectionItems.itemId} = ${itemId})`
        : sql<boolean>`false`,
      // Raw aliases: Drizzle would strip the table names inside this join otherwise (see `ref`).
      preview: sql<Media[]>`coalesce((select json_agg(s.m) from (select gi.media as m from collection_items ci join gallery_items gi on gi.id = ci.item_id where ci.collection_id = ${ref(collections.id)} order by ci.created_at desc limit 3) s), '[]'::json)`,
    })
    .from(collections)
    .where(eq(collections.userId, viewerId))
    .orderBy(desc(collections.createdAt));
}

export async function getCollection(id: string) {
  const [row] = await db
    .select({
      id: collections.id,
      name: collections.name,
      description: collections.description,
      isPrivate: collections.isPrivate,
      userId: collections.userId,
      owner: userRefColumns,
    })
    .from(collections)
    .innerJoin(users, eq(users.id, collections.userId))
    .where(eq(collections.id, id))
    .limit(1);
  return row ?? null;
}
