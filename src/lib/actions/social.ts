"use server";

import { and, eq, isNull, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import {
  collaborations,
  follows,
  galleryItems,
  listings,
  notifications,
  opportunities,
  posts,
  projects,
  SAVE_TARGETS,
  saves,
  users,
} from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { fail, type ActionResult } from "@/lib/validation";

const SIGN_IN = "Log in to do that.";

export async function toggleFollow(userId: string): Promise<ActionResult<{ following: boolean }>> {
  const viewer = await getViewer();
  if (!viewer) return fail(SIGN_IN);
  if (userId === viewer.id) return fail("You can't follow yourself.");
  const [target] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1);
  if (!target) return fail("That person no longer exists.");

  const removed = await db
    .delete(follows)
    .where(and(eq(follows.followerId, viewer.id), eq(follows.followingId, userId)))
    .returning();
  let following = false;
  if (!removed.length) {
    await db.insert(follows).values({ followerId: viewer.id, followingId: userId }).onConflictDoNothing();
    following = true;
    await notify({ userId, actorId: viewer.id, type: "follow", link: `/u/${viewer.username}` });
  }
  refresh();
  return { ok: true, data: { following } };
}

const saveTarget = z.enum(SAVE_TARGETS);

/** Toggles a bookmark on any content type. Keeps denormalised save counts in sync. */
export async function toggleSave(type: z.infer<typeof saveTarget>, id: string): Promise<ActionResult<{ saved: boolean }>> {
  const viewer = await getViewer();
  if (!viewer) return fail(SIGN_IN);
  if (!saveTarget.safeParse(type).success) return fail("Unknown item type.");

  const exists = await targetExists(type, id);
  if (!exists) return fail("That item no longer exists.");

  const removed = await db
    .delete(saves)
    .where(and(eq(saves.userId, viewer.id), eq(saves.targetType, type), eq(saves.targetId, id)))
    .returning();
  const saved = !removed.length;
  if (saved) await db.insert(saves).values({ userId: viewer.id, targetType: type, targetId: id }).onConflictDoNothing();

  const countExpr = sql`(select count(*) from ${saves} where ${saves.targetType} = ${type} and ${saves.targetId} = ${id})::int`;
  if (type === "gallery") await db.update(galleryItems).set({ saveCount: countExpr }).where(eq(galleryItems.id, id));
  if (type === "project") await db.update(projects).set({ saveCount: countExpr }).where(eq(projects.id, id));

  return { ok: true, data: { saved } };
}

async function targetExists(type: z.infer<typeof saveTarget>, id: string) {
  const table = {
    post: posts,
    listing: listings,
    gallery: galleryItems,
    project: projects,
    opportunity: opportunities,
    collaboration: collaborations,
  }[type];
  const rows = await db.select({ id: table.id }).from(table).where(eq(table.id, id)).limit(1);
  return rows.length > 0;
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const viewer = await requireViewer();
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, viewer.id), isNull(notifications.readAt)));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function markNotificationRead(id: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return fail(SIGN_IN);
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.id, id), eq(notifications.userId, viewer.id)));
  return { ok: true };
}
