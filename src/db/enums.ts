/**
 * Enum values and JSON column shapes shared by the schema and the UI.
 * Keep this file free of imports: client components import it directly, and
 * anything it pulls in ships to the browser.
 */

/** An uploaded image or video, as stored on posts, gallery items, projects… */
export type Media = {
  url: string;
  thumbUrl?: string;
  width: number;
  height: number;
  /** Dominant colour as a hex string, used as a placeholder while loading. */
  color?: string;
  type?: "image" | "video";
};

export type SocialLinks = Partial<
  Record<"twitter" | "instagram" | "linkedin" | "github" | "behance" | "dribbble" | "youtube", string>
>;

export type LinkItem = { label: string; url: string };
export type CommunityRule = { title: string; description?: string };

export const POST_TYPES = ["discussion", "showcase", "idea", "project", "question", "resource"] as const;
export type PostType = (typeof POST_TYPES)[number];

export const COMMENT_TARGETS = ["post", "project", "gallery"] as const;
export type CommentTarget = (typeof COMMENT_TARGETS)[number];

export const LISTING_CATEGORIES = ["creator", "studio", "agency", "product", "organization", "resource"] as const;
export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export const GALLERY_CATEGORIES = [
  "artwork",
  "calligraphy",
  "photography",
  "graphic-design",
  "architecture",
  "ui-ux",
  "illustration",
  "typography",
  "video",
  "experimental",
] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const SAVE_TARGETS = ["post", "listing", "gallery", "project", "opportunity", "collaboration"] as const;
export type SaveTarget = (typeof SAVE_TARGETS)[number];

export const PROJECT_STATUSES = ["idea", "in_progress", "completed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const COLLAB_TYPES = ["cofounder", "freelance", "partnership", "creative", "open-source", "mentorship"] as const;

export const COMPENSATIONS = ["paid", "unpaid", "volunteer", "equity"] as const;

export const LOCATION_TYPES = ["remote", "onsite", "hybrid"] as const;

export const CONTACT_METHODS = ["in_app", "email", "link"] as const;

export const OPPORTUNITY_TYPES = [
  "competition",
  "hackathon",
  "grant",
  "scholarship",
  "job",
  "internship",
  "exhibition",
  "mentorship",
  "funding",
] as const;
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];

export const NOTIFICATION_TYPES = [
  "follow",
  "comment",
  "reply",
  "like",
  "collab_interest",
  "contributor",
  "moderator",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
