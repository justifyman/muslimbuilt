import "server-only";
import { and, desc, eq, getTableColumns, ilike, ne, notInArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { follows, galleryItems, listings, posts, projectContributors, projects, users } from "@/db/schema";
import { likePattern, ref, userRefColumns } from "./shared";

export async function getProfile(username: string, viewerId: string | null) {
  const [row] = await db
    .select({
      ...userRefColumns,
      headline: users.headline,
      bio: users.bio,
      location: users.location,
      coverUrl: users.coverUrl,
      website: users.website,
      links: users.links,
      skills: users.skills,
      interests: users.interests,
      createdAt: users.createdAt,
      followers: sql<number>`(select count(*) from ${follows} where ${follows.followingId} = ${ref(users.id)})::int`,
      following: sql<number>`(select count(*) from ${follows} where ${follows.followerId} = ${ref(users.id)})::int`,
      postCount: sql<number>`(select count(*) from ${posts} where ${posts.authorId} = ${ref(users.id)})::int`,
      galleryCount: sql<number>`(select count(*) from ${galleryItems} where ${galleryItems.authorId} = ${ref(users.id)})::int`,
      projectCount: sql<number>`(select count(*) from ${projects} where ${projects.ownerId} = ${ref(users.id)} or ${projects.id} in (select ${projectContributors.projectId} from ${projectContributors} where ${projectContributors.userId} = ${ref(users.id)}))::int`,
      listingCount: sql<number>`(select count(*) from ${listings} where ${listings.ownerId} = ${ref(users.id)})::int`,
      isFollowing: viewerId
        ? sql<boolean>`exists(select 1 from ${follows} where ${follows.followerId} = ${viewerId} and ${follows.followingId} = ${ref(users.id)})`
        : sql<boolean>`false`,
      followsViewer: viewerId
        ? sql<boolean>`exists(select 1 from ${follows} where ${follows.followerId} = ${ref(users.id)} and ${follows.followingId} = ${viewerId})`
        : sql<boolean>`false`,
    })
    .from(users)
    .where(eq(users.username, username.toLowerCase()))
    .limit(1);
  return row ?? null;
}

/** Full editable profile for the settings page. */
export async function getOwnProfile(userId: string) {
  // Everything except the password hash, which is never even read here.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...columns } = getTableColumns(users);
  const [row] = await db
    .select({ ...columns, hasPassword: sql<boolean>`${users.passwordHash} is not null` })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row ?? null;
}

export async function getFollowList(userId: string, direction: "followers" | "following", viewerId: string | null) {
  const joinOn = direction === "followers" ? follows.followerId : follows.followingId;
  const filterOn = direction === "followers" ? follows.followingId : follows.followerId;
  return db
    .select({
      ...userRefColumns,
      headline: users.headline,
      isFollowing: viewerId
        ? sql<boolean>`exists(select 1 from ${follows} f2 where f2.follower_id = ${viewerId} and f2.following_id = ${users.id})`
        : sql<boolean>`false`,
    })
    .from(follows)
    .innerJoin(users, eq(users.id, joinOn))
    .where(eq(filterOn, userId))
    .orderBy(desc(follows.createdAt))
    .limit(200);
}

export type CreatorCardData = Awaited<ReturnType<typeof suggestCreators>>[number];

/** Creators to follow: active people the viewer doesn't follow yet, optionally matching interests. */
export async function suggestCreators(viewerId: string | null, opts: { interests?: string[]; limit?: number } = {}) {
  const where: SQL[] = [];
  if (viewerId) {
    where.push(ne(users.id, viewerId));
    where.push(
      notInArray(
        users.id,
        db.select({ id: follows.followingId }).from(follows).where(eq(follows.followerId, viewerId)),
      ),
    );
  }
  // Only rank by shared interests when there are some: a bare `ORDER BY 0` would be read as a column position.
  const overlap = opts.interests?.length
    ? [desc(sql`cardinality(array(select unnest(${users.interests}) intersect select unnest(array[${sql.join(opts.interests.map((i) => sql`${i}`), sql`, `)}]::text[])))`)]
    : [];
  return db
    .select({
      ...userRefColumns,
      headline: users.headline,
      location: users.location,
      interests: users.interests,
      followers: sql<number>`(select count(*) from ${follows} where ${follows.followingId} = ${ref(users.id)})::int`,
      recentWork: sql<{ id: string; thumb: string; color: string | null }[]>`coalesce((select json_agg(w) from (select ${galleryItems.id} as id, coalesce(${galleryItems.media}->>'thumbUrl', ${galleryItems.media}->>'url') as thumb, ${galleryItems.media}->>'color' as color from ${galleryItems} where ${galleryItems.authorId} = ${ref(users.id)} and ${galleryItems.media}->>'type' is distinct from 'video' order by ${galleryItems.createdAt} desc limit 3) w), '[]'::json)`,
    })
    .from(users)
    .where(and(...where))
    .orderBy(
      ...overlap,
      desc(
        sql`(select count(*) from ${galleryItems} where ${galleryItems.authorId} = ${users.id}) + (select count(*) from ${posts} where ${posts.authorId} = ${users.id}) + (select count(*) from ${follows} where ${follows.followingId} = ${users.id}) * 2`,
      ),
    )
    .limit(opts.limit ?? 6);
}

export async function searchUsers(q: string, limit = 20, viewerId: string | null = null) {
  const p = likePattern(q);
  return db
    .select({
      ...userRefColumns,
      headline: users.headline,
      location: users.location,
      isFollowing: viewerId
        ? sql<boolean>`exists(select 1 from ${follows} where ${follows.followerId} = ${viewerId} and ${follows.followingId} = ${ref(users.id)})`
        : sql<boolean>`false`,
    })
    .from(users)
    .where(
      or(
        ilike(users.username, p),
        ilike(users.displayName, p),
        ilike(users.headline, p),
        sql`exists(select 1 from unnest(${users.skills}) s where s ilike ${p})`,
      ),
    )
    .orderBy(desc(sql`(select count(*) from ${follows} where ${follows.followingId} = ${ref(users.id)})`))
    .limit(limit);
}

export async function findUserByUsername(username: string) {
  const [row] = await db
    .select(userRefColumns)
    .from(users)
    .where(eq(users.username, username.replace(/^@/, "").toLowerCase()))
    .limit(1);
  return row ?? null;
}
