import "server-only";
import { and, desc, eq, gte, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  communities,
  communityMembers,
  follows,
  postVotes,
  posts,
  projects,
  users,
  type Media,
  type PostType,
} from "@/db/schema";
import { likePattern, PAGE_SIZE, ref, savedByViewer, type UserRef, userRefColumns } from "./shared";

export type FeedKind = "home" | "popular" | "new" | "following";
export type TopRange = "day" | "week" | "month" | "year" | "all";

export type PostCardData = {
  id: string;
  type: PostType;
  title: string;
  body: string;
  images: Media[];
  linkUrl: string | null;
  tags: string[];
  score: number;
  commentCount: number;
  createdAt: Date;
  editedAt: Date | null;
  /** With their headline, for the hover card. */
  author: UserRef & { headline: string };
  community: { id: string; slug: string; name: string; iconUrl: string | null; color: string };
  project: { slug: string; title: string } | null;
  myVote: number;
  saved: boolean;
  /** Whether the viewer already follows the author (false when logged out). */
  authorFollowed: boolean;
};

const HOT = sql`(sign(${posts.score}) * log(greatest(abs(${posts.score}), 1)) + ${posts.commentCount} * 0.05 + extract(epoch from ${posts.createdAt}) / 45000)`;

function postColumns(viewerId: string | null) {
  return {
    id: posts.id,
    type: posts.type,
    title: posts.title,
    body: posts.body,
    images: posts.images,
    linkUrl: posts.linkUrl,
    tags: posts.tags,
    score: posts.score,
    commentCount: posts.commentCount,
    createdAt: posts.createdAt,
    editedAt: posts.editedAt,
    author: { ...userRefColumns, headline: users.headline },
    community: {
      id: communities.id,
      slug: communities.slug,
      name: communities.name,
      iconUrl: communities.iconUrl,
      color: communities.color,
    },
    projectSlug: projects.slug,
    projectTitle: projects.title,
    myVote: viewerId
      ? sql<number>`coalesce((select ${postVotes.value} from ${postVotes} where ${postVotes.postId} = ${ref(posts.id)} and ${postVotes.userId} = ${viewerId}), 0)::int`
      : sql<number>`0`,
    saved: savedByViewer("post", posts.id, viewerId),
    authorFollowed: viewerId
      ? sql<boolean>`exists(select 1 from ${follows} where ${follows.followerId} = ${viewerId} and ${follows.followingId} = ${ref(posts.authorId)})`
      : sql<boolean>`false`,
  };
}

type RawRow = Awaited<ReturnType<typeof basePostQuery>>[number];

function basePostQuery(viewerId: string | null) {
  return db
    .select(postColumns(viewerId))
    .from(posts)
    .innerJoin(users, eq(users.id, posts.authorId))
    .innerJoin(communities, eq(communities.id, posts.communityId))
    .leftJoin(projects, eq(projects.id, posts.projectId));
}

function toCard(row: RawRow, truncate?: number): PostCardData {
  const { projectSlug, projectTitle, ...rest } = row;
  return {
    ...rest,
    body: truncate && rest.body.length > truncate ? `${rest.body.slice(0, truncate)}…` : rest.body,
    myVote: Number(row.myVote),
    authorFollowed: Boolean(row.authorFollowed),
    project: projectSlug && projectTitle ? { slug: projectSlug, title: projectTitle } : null,
  };
}

export type FeedOptions = {
  feed?: FeedKind;
  viewerId: string | null;
  communityId?: string;
  /** Same as communityId, by slug: lets the feed load at the same time as the community. */
  communitySlug?: string;
  authorId?: string;
  projectId?: string;
  type?: PostType;
  types?: readonly PostType[];
  ids?: string[];
  sort?: "hot" | "new" | "top";
  range?: TopRange;
  offset?: number;
  limit?: number;
};

const RANGE_DAYS: Record<TopRange, number | null> = { day: 1, week: 7, month: 30, year: 365, all: null };

export async function getFeed(opts: FeedOptions): Promise<{ posts: PostCardData[]; nextOffset: number | null }> {
  const { viewerId, feed = "popular", offset = 0, limit = PAGE_SIZE } = opts;
  const where: (SQL | undefined)[] = [];
  let sort = opts.sort ?? (feed === "new" ? "new" : "hot");
  let hot: SQL = HOT;

  if (opts.communityId) where.push(eq(posts.communityId, opts.communityId));
  if (opts.communitySlug) where.push(eq(communities.slug, opts.communitySlug));
  if (opts.authorId) where.push(eq(posts.authorId, opts.authorId));
  if (opts.projectId) where.push(eq(posts.projectId, opts.projectId));
  if (opts.type) where.push(eq(posts.type, opts.type));
  if (opts.types) where.push(inArray(posts.type, [...opts.types]));
  if (opts.ids) where.push(opts.ids.length ? inArray(posts.id, opts.ids) : sql`false`);

  if (feed === "following") {
    if (!viewerId) return { posts: [], nextOffset: null };
    where.push(
      sql`${posts.authorId} in (select ${follows.followingId} from ${follows} where ${follows.followerId} = ${viewerId})`,
    );
    sort = opts.sort ?? "new";
  } else if (feed === "home" && viewerId && !opts.communityId && !opts.communitySlug) {
    // "For you": every post stays eligible, so the timeline is never empty, but your
    // network ranks higher. One unit of HOT is ~12.5 hours of recency, so a post by
    // someone you follow (+2) beats a stranger's post from about a day later.
    hot = sql`(${HOT}
      + case when ${posts.authorId} in (select ${follows.followingId} from ${follows} where ${follows.followerId} = ${viewerId}) then 2 else 0 end
      + case when ${posts.communityId} in (select ${communityMembers.communityId} from ${communityMembers} where ${communityMembers.userId} = ${viewerId}) then 1 else 0 end
      + case when exists (
          select 1 from unnest((select ${users.interests} from ${users} where ${users.id} = ${viewerId})) as i(name)
          where lower(i.name) = lower(${communities.name})
             or lower(replace(i.name, ' ', '')) = any(${posts.tags})
             or lower(replace(i.name, ' ', '-')) = any(${posts.tags})
        ) then 0.5 else 0 end)`;
  }

  if (sort === "top" && opts.range && RANGE_DAYS[opts.range]) {
    where.push(gte(posts.createdAt, sql`now() - make_interval(days => ${RANGE_DAYS[opts.range]})`));
  }

  const order =
    sort === "new"
      ? [desc(posts.createdAt)]
      : sort === "top"
        ? [desc(posts.score), desc(posts.createdAt)]
        : [desc(hot), desc(posts.createdAt)];

  const rows = await basePostQuery(viewerId)
    .where(and(...where))
    .orderBy(...order)
    .limit(limit + 1)
    .offset(offset);

  return {
    posts: rows.slice(0, limit).map((r) => toCard(r, 420)),
    nextOffset: rows.length > limit ? offset + limit : null,
  };
}

export async function getPost(id: string, viewerId: string | null): Promise<PostCardData | null> {
  const [row] = await basePostQuery(viewerId).where(eq(posts.id, id)).limit(1);
  return row ? toCard(row) : null;
}

/** For edit forms: the raw post (author check is done by the caller). */
export async function getPostForEdit(id: string) {
  return db.query.posts.findFirst({ where: eq(posts.id, id) });
}

/** The N most popular forum posts of the last fortnight (falls back to all-time). */
export async function getPopularPosts(limit = 2) {
  const cols = {
    id: posts.id,
    title: posts.title,
    score: posts.score,
    commentCount: posts.commentCount,
    type: posts.type,
    community: { slug: communities.slug, name: communities.name, color: communities.color, iconUrl: communities.iconUrl },
  };
  const engagement = sql`(${posts.score} + ${posts.commentCount} * 2)`;
  const recent = await db
    .select(cols)
    .from(posts)
    .innerJoin(communities, eq(communities.id, posts.communityId))
    .where(gte(posts.createdAt, sql`now() - interval '14 days'`))
    .orderBy(desc(engagement), desc(posts.createdAt))
    .limit(limit);
  if (recent.length >= limit) return recent;
  return db
    .select(cols)
    .from(posts)
    .innerJoin(communities, eq(communities.id, posts.communityId))
    .orderBy(desc(engagement), desc(posts.createdAt))
    .limit(limit);
}

export async function searchPosts(q: string, viewerId: string | null, opts: { tag?: string; limit?: number } = {}) {
  const where: SQL[] = [];
  if (q) {
    const pattern = likePattern(q);
    where.push(or(ilike(posts.title, pattern), ilike(posts.body, pattern))!);
  }
  if (opts.tag) where.push(sql`${opts.tag} = any(${posts.tags})`);
  const rows = await basePostQuery(viewerId)
    .where(and(...where))
    .orderBy(desc(HOT))
    .limit(opts.limit ?? 20);
  return rows.map((r) => toCard(r, 300));
}
