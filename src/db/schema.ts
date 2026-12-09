import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { shortId } from "../lib/ids";
import {
  POST_TYPES,
  COMMENT_TARGETS,
  LISTING_CATEGORIES,
  GALLERY_CATEGORIES,
  SAVE_TARGETS,
  PROJECT_STATUSES,
  COLLAB_TYPES,
  COMPENSATIONS,
  LOCATION_TYPES,
  CONTACT_METHODS,
  OPPORTUNITY_TYPES,
  NOTIFICATION_TYPES,
} from "./enums";
import type {
  Media,
  SocialLinks,
  LinkItem,
  CommunityRule,
} from "./enums";

// Re-exported so server code can keep importing everything from "@/db/schema".
export * from "./enums";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => shortId());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();
const tags = () => text("tags").array().notNull().default(sql`'{}'::text[]`);

// ─── Users & auth ────────────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: id(),
    email: text("email").notNull(),
    /** Null for people who only ever signed in with Google or Discord. */
    passwordHash: text("password_hash"),
    username: text("username").notNull(),
    displayName: text("display_name").notNull(),
    bio: text("bio").notNull().default(""),
    headline: text("headline").notNull().default(""),
    location: text("location"),
    avatarUrl: text("avatar_url"),
    coverUrl: text("cover_url"),
    website: text("website"),
    links: jsonb("links").$type<SocialLinks>().notNull().default({}),
    skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
    interests: text("interests").array().notNull().default(sql`'{}'::text[]`),
    role: text("role", { enum: ["member", "admin"] }).notNull().default("member"),
    onboarded: boolean("onboarded").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email), uniqueIndex("users_username_idx").on(t.username)],
);

/** A Google or Discord account that signs in to a muslimbuilt user. */
export const OAUTH_PROVIDERS = ["google", "discord"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    provider: text("provider", { enum: OAUTH_PROVIDERS }).notNull(),
    /** The provider's stable id for the person (Google's `sub`, Discord's user id). */
    providerAccountId: text("provider_account_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: text("email"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] }), index("oauth_accounts_user_idx").on(t.userId)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 of the session token; the raw token only lives in the cookie. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/**
 * Fixed-window counters for rate limiting (sign-in attempts, uploads, posting…).
 * Kept in Postgres so limits hold across serverless instances.
 */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const follows = pgTable(
  "follows",
  {
    followerId: text("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.followerId, t.followingId] }), index("follows_following_idx").on(t.followingId)],
);

// ─── Communities & forum ─────────────────────────────────────────────────────

export const communities = pgTable(
  "communities",
  {
    id: id(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    iconUrl: text("icon_url"),
    bannerUrl: text("banner_url"),
    color: text("color").notNull().default("#2f4fd1"),
    category: text("category"),
    rules: jsonb("rules").$type<CommunityRule[]>().notNull().default([]),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    memberCount: integer("member_count").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("communities_slug_idx").on(t.slug)],
);

export const communityMembers = pgTable(
  "community_members",
  {
    communityId: text("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["member", "moderator"] }).notNull().default("member"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.communityId, t.userId] }), index("community_members_user_idx").on(t.userId)],
);

export const posts = pgTable(
  "posts",
  {
    id: id(),
    communityId: text("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type", { enum: POST_TYPES }).notNull().default("discussion"),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    images: jsonb("images").$type<Media[]>().notNull().default([]),
    linkUrl: text("link_url"),
    tags: tags(),
    projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
    score: integer("score").notNull().default(0),
    upvotes: integer("upvotes").notNull().default(0),
    downvotes: integer("downvotes").notNull().default(0),
    commentCount: integer("comment_count").notNull().default(0),
    createdAt: createdAt(),
    editedAt: timestamp("edited_at", { withTimezone: true }),
  },
  (t) => [
    index("posts_community_idx").on(t.communityId, t.createdAt),
    index("posts_author_idx").on(t.authorId, t.createdAt),
    index("posts_created_idx").on(t.createdAt),
    index("posts_project_idx").on(t.projectId),
  ],
);

export const postVotes = pgTable(
  "post_votes",
  {
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    value: smallint("value").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.userId] })],
);

export const comments = pgTable(
  "comments",
  {
    id: id(),
    targetType: text("target_type", { enum: COMMENT_TARGETS }).notNull(),
    targetId: text("target_id").notNull(),
    parentId: text("parent_id"),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    score: integer("score").notNull().default(0),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    editedAt: timestamp("edited_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("comments_target_idx").on(t.targetType, t.targetId), index("comments_author_idx").on(t.authorId)],
);

export const commentVotes = pgTable(
  "comment_votes",
  {
    commentId: text("comment_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    value: smallint("value").notNull(),
  },
  (t) => [primaryKey({ columns: [t.commentId, t.userId] })],
);

// ─── Directory ───────────────────────────────────────────────────────────────

export const listings = pgTable(
  "listings",
  {
    id: id(),
    slug: text("slug").notNull(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull().default(""),
    category: text("category", { enum: LISTING_CATEGORIES }).notNull(),
    logoUrl: text("logo_url"),
    cover: jsonb("cover").$type<Media | null>(),
    website: text("website"),
    links: jsonb("links").$type<SocialLinks>().notNull().default({}),
    location: text("location"),
    tags: tags(),
    featured: boolean("featured").notNull().default(false),
    /** Starting votes added by the directory-apps script; upvoteCount is the real votes plus these. */
    seededUpvotes: integer("seeded_upvotes").notNull().default(0),
    upvoteCount: integer("upvote_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("listings_slug_idx").on(t.slug),
    index("listings_owner_idx").on(t.ownerId),
    index("listings_category_idx").on(t.category),
  ],
);

export const listingUpvotes = pgTable(
  "listing_upvotes",
  {
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.listingId, t.userId] })],
);

// ─── Gallery ─────────────────────────────────────────────────────────────────

export const galleryItems = pgTable(
  "gallery_items",
  {
    id: id(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    category: text("category", { enum: GALLERY_CATEGORIES }).notNull(),
    media: jsonb("media").$type<Media>().notNull(),
    extraMedia: jsonb("extra_media").$type<Media[]>().notNull().default([]),
    tags: tags(),
    projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
    likeCount: integer("like_count").notNull().default(0),
    commentCount: integer("comment_count").notNull().default(0),
    saveCount: integer("save_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("gallery_author_idx").on(t.authorId, t.createdAt),
    index("gallery_category_idx").on(t.category, t.createdAt),
    index("gallery_created_idx").on(t.createdAt),
  ],
);

export const galleryLikes = pgTable(
  "gallery_likes",
  {
    itemId: text("item_id")
      .notNull()
      .references(() => galleryItems.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.itemId, t.userId] })],
);

export const collections = pgTable(
  "collections",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    isPrivate: boolean("is_private").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("collections_user_idx").on(t.userId)],
);

export const collectionItems = pgTable(
  "collection_items",
  {
    collectionId: text("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    itemId: text("item_id")
      .notNull()
      .references(() => galleryItems.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.collectionId, t.itemId] })],
);

// ─── Saves (bookmarks across every content type) ────────────────────────────

export const saves = pgTable(
  "saves",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetType: text("target_type", { enum: SAVE_TARGETS }).notNull(),
    targetId: text("target_id").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.targetType, t.targetId] })],
);

// ─── Projects ────────────────────────────────────────────────────────────────

export const projects = pgTable(
  "projects",
  {
    id: id(),
    slug: text("slug").notNull(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    description: text("description").notNull().default(""),
    cover: jsonb("cover").$type<Media | null>(),
    images: jsonb("images").$type<Media[]>().notNull().default([]),
    category: text("category").notNull(),
    tags: tags(),
    links: jsonb("links").$type<LinkItem[]>().notNull().default([]),
    status: text("status", { enum: PROJECT_STATUSES }).notNull().default("idea"),
    commentCount: integer("comment_count").notNull().default(0),
    saveCount: integer("save_count").notNull().default(0),
    upvoteCount: integer("upvote_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("projects_slug_idx").on(t.slug), index("projects_owner_idx").on(t.ownerId)],
);

/** Product Hunt-style upvotes: one per person per project. */
export const projectUpvotes = pgTable(
  "project_upvotes",
  {
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.userId] }), index("project_upvotes_created_idx").on(t.createdAt)],
);

export const projectContributors = pgTable(
  "project_contributors",
  {
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("Contributor"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.userId] }), index("project_contributors_user_idx").on(t.userId)],
);

// ─── Collaborations ──────────────────────────────────────────────────────────

export const collaborations = pgTable(
  "collaborations",
  {
    id: id(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    roles: text("roles").array().notNull().default(sql`'{}'::text[]`),
    collabType: text("collab_type", { enum: COLLAB_TYPES }).notNull(),
    compensation: text("compensation", { enum: COMPENSATIONS }).notNull(),
    locationType: text("location_type", { enum: LOCATION_TYPES }).notNull().default("remote"),
    location: text("location"),
    contactMethod: text("contact_method", { enum: CONTACT_METHODS }).notNull().default("in_app"),
    contactValue: text("contact_value"),
    status: text("status", { enum: ["open", "closed"] }).notNull().default("open"),
    interestCount: integer("interest_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("collabs_author_idx").on(t.authorId), index("collabs_status_idx").on(t.status, t.createdAt)],
);

export const collabInterests = pgTable(
  "collab_interests",
  {
    collabId: text("collab_id")
      .notNull()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    message: text("message").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.collabId, t.userId] })],
);

// ─── Opportunities ───────────────────────────────────────────────────────────

export const opportunities = pgTable(
  "opportunities",
  {
    id: id(),
    slug: text("slug").notNull(),
    postedBy: text("posted_by").references(() => users.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    organization: text("organization").notNull(),
    type: text("type", { enum: OPPORTUNITY_TYPES }).notNull(),
    summary: text("summary").notNull(),
    description: text("description").notNull().default(""),
    eligibility: text("eligibility").notNull().default(""),
    deadline: timestamp("deadline", { withTimezone: true }),
    location: text("location"),
    isRemote: boolean("is_remote").notNull().default(false),
    compensation: text("compensation"),
    applyUrl: text("apply_url").notNull(),
    cover: jsonb("cover").$type<Media | null>(),
    tags: tags(),
    featured: boolean("featured").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("opportunities_slug_idx").on(t.slug), index("opportunities_deadline_idx").on(t.deadline)],
);

// ─── Notifications ───────────────────────────────────────────────────────────

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    actorId: text("actor_id").references(() => users.id, { onDelete: "cascade" }),
    type: text("type", { enum: NOTIFICATION_TYPES }).notNull(),
    /** Human-readable context, e.g. the title of the post that was commented on. */
    subject: text("subject").notNull().default(""),
    /** Optional excerpt, e.g. the comment text. */
    excerpt: text("excerpt").notNull().default(""),
    link: text("link").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.createdAt)],
);

// ─── Relations (used by the relational query API) ───────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  memberships: many(communityMembers),
}));

export const communitiesRelations = relations(communities, ({ many, one }) => ({
  members: many(communityMembers),
  posts: many(posts),
  creator: one(users, { fields: [communities.createdBy], references: [users.id] }),
}));

export const communityMembersRelations = relations(communityMembers, ({ one }) => ({
  community: one(communities, { fields: [communityMembers.communityId], references: [communities.id] }),
  user: one(users, { fields: [communityMembers.userId], references: [users.id] }),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  community: one(communities, { fields: [posts.communityId], references: [communities.id] }),
  project: one(projects, { fields: [posts.projectId], references: [projects.id] }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, { fields: [projects.ownerId], references: [users.id] }),
  contributors: many(projectContributors),
}));

export const projectContributorsRelations = relations(projectContributors, ({ one }) => ({
  project: one(projects, { fields: [projectContributors.projectId], references: [projects.id] }),
  user: one(users, { fields: [projectContributors.userId], references: [users.id] }),
}));
