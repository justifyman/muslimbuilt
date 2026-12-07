/**
 * The homepage's vocabulary, shared by the server queries and the client list.
 * Keep it free of server imports.
 */
import type { PostType } from "@/db/enums";

/** Posts that show something someone made. They sit in the main list with projects. */
export const MAKING_POST_TYPES = ["showcase", "project"] as const satisfies readonly PostType[];
/** Conversation posts: the forum. Mixed into the homepage now and then. */
export const FORUM_POST_TYPES = ["discussion", "question", "idea", "resource"] as const satisfies readonly PostType[];

export const HOME_TABS = [
  { value: "today", label: "Today", href: "/" },
  { value: "week", label: "This week", href: "/?tab=week" },
  { value: "all", label: "All time", href: "/?tab=all" },
  { value: "following", label: "Following", href: "/?tab=following" },
] as const;
export type HomeTab = (typeof HOME_TABS)[number]["value"];

export function parseHomeTab(value: unknown): HomeTab {
  return HOME_TABS.some((t) => t.value === value) ? (value as HomeTab) : "today";
}

/** Makings per page; one forum post, one gallery piece and one directory listing are mixed into each. */
export const HOME_PAGE_MAKINGS = 9;
