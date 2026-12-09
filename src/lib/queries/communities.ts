import "server-only";
import { and, asc, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { communities, communityMembers, posts, users } from "@/db/schema";
import { likePattern, ref, userRefColumns } from "./shared";

export type CommunityCardData = {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconUrl: string | null;
  bannerUrl: string | null;
  color: string;
  category: string | null;
  memberCount: number;
  postCount: number;
  joined: boolean;
};

function communityColumns(viewerId: string | null) {
  return {
    id: communities.id,
    slug: communities.slug,
    name: communities.name,
    description: communities.description,
    iconUrl: communities.iconUrl,
    bannerUrl: communities.bannerUrl,
    color: communities.color,
    category: communities.category,
    memberCount: communities.memberCount,
    postCount: sql<number>`(select count(*) from ${posts} where ${posts.communityId} = ${ref(communities.id)})::int`,
    joined: viewerId
      ? sql<boolean>`exists(select 1 from ${communityMembers} where ${communityMembers.communityId} = ${ref(communities.id)} and ${communityMembers.userId} = ${viewerId})`
      : sql<boolean>`false`,
  };
}

export async function listCommunities(opts: {
  viewerId: string | null;
  q?: string;
  category?: string;
  sort?: "popular" | "new" | "active";
  limit?: number;
  joinedOnly?: boolean;
}): Promise<CommunityCardData[]> {
  const where: SQL[] = [];
  if (opts.q) {
    const p = likePattern(opts.q);
    where.push(or(ilike(communities.name, p), ilike(communities.description, p))!);
  }
  if (opts.category) where.push(eq(communities.category, opts.category));
  if (opts.joinedOnly && opts.viewerId) {
    where.push(
      sql`${communities.id} in (select ${communityMembers.communityId} from ${communityMembers} where ${communityMembers.userId} = ${opts.viewerId})`,
    );
  }
  const order =
    opts.sort === "new"
      ? [desc(communities.createdAt)]
      : opts.sort === "active"
        ? [
            desc(
              sql`(select count(*) from ${posts} where ${posts.communityId} = ${communities.id} and ${posts.createdAt} > now() - interval '30 days')`,
            ),
            desc(communities.memberCount),
          ]
        : [desc(communities.memberCount), asc(communities.name)];
  return db
    .select(communityColumns(opts.viewerId))
    .from(communities)
    .where(and(...where))
    .orderBy(...order)
    .limit(opts.limit ?? 60);
}

/** The communities the viewer belongs to, for the navigation sidebar and post form. */
export async function getViewerCommunities(viewerId: string) {
  return db
    .select({
      id: communities.id,
      slug: communities.slug,
      name: communities.name,
      iconUrl: communities.iconUrl,
      color: communities.color,
      role: communityMembers.role,
    })
    .from(communityMembers)
    .innerJoin(communities, eq(communities.id, communityMembers.communityId))
    .where(eq(communityMembers.userId, viewerId))
    .orderBy(asc(communities.name));
}

export async function getCommunity(slug: string, viewerId: string | null) {
  // The community and its moderators load in one round trip (both by slug).
  const [[community], moderators] = await Promise.all([
    db
    .select({
      ...communityColumns(viewerId),
      rules: communities.rules,
      createdAt: communities.createdAt,
      viewerRole: viewerId
        ? sql<"member" | "moderator" | null>`(select ${communityMembers.role} from ${communityMembers} where ${communityMembers.communityId} = ${ref(communities.id)} and ${communityMembers.userId} = ${viewerId})`
        : sql<null>`null`,
    })
    .from(communities)
    .where(eq(communities.slug, slug))
    .limit(1),
    db
      .select(userRefColumns)
      .from(communityMembers)
      .innerJoin(users, eq(users.id, communityMembers.userId))
      .innerJoin(communities, eq(communities.id, communityMembers.communityId))
      .where(and(eq(communities.slug, slug), eq(communityMembers.role, "moderator")))
      .orderBy(asc(communityMembers.createdAt)),
  ]);
  if (!community) return null;
  return { ...community, moderators };
}

/** Whether the user moderates the community a post was made in (by post id, so it needs no lookup first). */
export async function isPostCommunityModerator(postId: string, userId: string) {
  const [row] = await db
    .select({ role: communityMembers.role })
    .from(communityMembers)
    .where(
      and(
        sql`${communityMembers.communityId} = (select ${posts.communityId} from ${posts} where ${posts.id} = ${postId})`,
        eq(communityMembers.userId, userId),
      ),
    )
    .limit(1);
  return row?.role === "moderator";
}

export async function isCommunityModerator(communityId: string, userId: string) {
  const [row] = await db
    .select({ role: communityMembers.role })
    .from(communityMembers)
    .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.userId, userId)))
    .limit(1);
  return row?.role === "moderator";
}

/** All communities (lightweight) for pickers. */
export async function getAllCommunitiesLite() {
  return db
    .select({ id: communities.id, slug: communities.slug, name: communities.name, iconUrl: communities.iconUrl, color: communities.color })
    .from(communities)
    .orderBy(desc(communities.memberCount))
    .limit(200);
}
