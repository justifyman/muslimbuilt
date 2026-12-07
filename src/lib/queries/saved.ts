import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { saves, type SaveTarget } from "@/db/schema";
import { listCollabs } from "./collabs";
import { listGallery } from "./gallery";
import { listListings } from "./listings";
import { listOpportunities } from "./opportunities";
import { getFeed } from "./posts";
import { listProjects } from "./projects";

const MAX = 200;

async function savedIds(userId: string, type: SaveTarget) {
  const rows = await db
    .select({ id: saves.targetId })
    .from(saves)
    .where(and(eq(saves.userId, userId), eq(saves.targetType, type)))
    .orderBy(desc(saves.createdAt))
    .limit(MAX);
  return rows.map((r) => r.id);
}

/** Re-orders items to match the order they were saved in (newest first). */
function inSavedOrder<T extends { id: string }>(ids: string[], items: T[]) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return ids.map((id) => byId.get(id)).filter((x): x is T => !!x);
}

export async function getSavedCounts(userId: string) {
  const rows = await db.select({ type: saves.targetType }).from(saves).where(eq(saves.userId, userId));
  const counts: Partial<Record<SaveTarget, number>> = {};
  for (const r of rows) counts[r.type] = (counts[r.type] ?? 0) + 1;
  return counts;
}

export async function getSavedPosts(userId: string) {
  const ids = await savedIds(userId, "post");
  const { posts } = await getFeed({ viewerId: userId, feed: "new", ids, limit: MAX });
  return inSavedOrder(ids, posts);
}

export async function getSavedGallery(userId: string) {
  const ids = await savedIds(userId, "gallery");
  const { items } = await listGallery({ viewerId: userId, ids, limit: MAX });
  return inSavedOrder(ids, items);
}

export async function getSavedListings(userId: string) {
  const ids = await savedIds(userId, "listing");
  const { listings } = await listListings({ viewerId: userId, ids, limit: MAX });
  return inSavedOrder(ids, listings);
}

export async function getSavedProjects(userId: string) {
  const ids = await savedIds(userId, "project");
  const { projects } = await listProjects({ viewerId: userId, ids, limit: MAX });
  return inSavedOrder(ids, projects);
}

export async function getSavedOpportunities(userId: string) {
  const ids = await savedIds(userId, "opportunity");
  const { opportunities } = await listOpportunities({ viewerId: userId, ids, includeExpired: true, limit: MAX });
  return inSavedOrder(ids, opportunities);
}

export async function getSavedCollabs(userId: string) {
  const ids = await savedIds(userId, "collaboration");
  const { collabs } = await listCollabs({ viewerId: userId, ids, includeClosed: true, limit: MAX });
  return inSavedOrder(ids, collabs);
}
