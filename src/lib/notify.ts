import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications, type NotificationType } from "@/db/schema";

/**
 * Creates a notification, skipping self-notifications and collapsing an
 * identical unread one (e.g. like → unlike → like) into a single entry.
 */
export async function notify(n: {
  userId: string;
  actorId: string;
  type: NotificationType;
  subject?: string;
  excerpt?: string;
  link: string;
}) {
  if (n.userId === n.actorId) return;
  try {
    if (n.type === "like" || n.type === "follow") {
      const [dupe] = await db
        .select({ id: notifications.id })
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, n.userId),
            eq(notifications.actorId, n.actorId),
            eq(notifications.type, n.type),
            eq(notifications.link, n.link),
            isNull(notifications.readAt),
          ),
        )
        .limit(1);
      if (dupe) return;
    }
    await db.insert(notifications).values({
      userId: n.userId,
      actorId: n.actorId,
      type: n.type,
      subject: (n.subject ?? "").slice(0, 200),
      excerpt: (n.excerpt ?? "").slice(0, 280),
      link: n.link,
    });
  } catch (err) {
    // Notifications are best-effort; never fail the user's action because of them.
    console.error("[notify]", err);
  }
}
