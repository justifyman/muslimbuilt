import "server-only";
import { cache } from "react";
import { getViewer, type Viewer } from "@/lib/auth";
import { getUnreadCount } from "@/lib/queries/notifications";

export type NavState = { viewer: Viewer | null; unread: number };

/** The signed-in person and their unread count, fetched once per request for every nav surface. */
export const getNavState = cache(async (): Promise<NavState> => {
  const viewer = await getViewer();
  return { viewer, unread: viewer ? await getUnreadCount(viewer.id) : 0 };
});
