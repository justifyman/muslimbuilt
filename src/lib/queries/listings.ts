import "server-only";
import { and, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { follows, listings, listingUpvotes, users, type ListingCategory, type Media, type SocialLinks } from "@/db/schema";
import { likePattern, ref, savedByViewer, type UserRef, userRefColumns } from "./shared";

export type ListingCardData = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: ListingCategory;
  logoUrl: string | null;
  cover: Media | null;
  location: string | null;
  tags: string[];
  featured: boolean;
  upvoteCount: number;
  website: string | null;
  createdAt: Date;
  owner: UserRef;
  upvoted: boolean;
  saved: boolean;
};

function listingColumns(viewerId: string | null) {
  return {
    id: listings.id,
    slug: listings.slug,
    name: listings.name,
    tagline: listings.tagline,
    category: listings.category,
    logoUrl: listings.logoUrl,
    cover: listings.cover,
    location: listings.location,
    tags: listings.tags,
    featured: listings.featured,
    upvoteCount: listings.upvoteCount,
    website: listings.website,
    createdAt: listings.createdAt,
    owner: userRefColumns,
    upvoted: viewerId
      ? sql<boolean>`exists(select 1 from ${listingUpvotes} where ${listingUpvotes.listingId} = ${ref(listings.id)} and ${listingUpvotes.userId} = ${viewerId})`
      : sql<boolean>`false`,
    saved: savedByViewer("listing", listings.id, viewerId),
  };
}

export type ListingSort = "popular" | "new" | "featured";

export async function listListings(opts: {
  viewerId: string | null;
  category?: ListingCategory;
  q?: string;
  tag?: string;
  ownerId?: string;
  /** Only listings owned by people this user follows. */
  followedBy?: string;
  featured?: boolean;
  ids?: string[];
  sort?: ListingSort;
  offset?: number;
  limit?: number;
}): Promise<{ listings: ListingCardData[]; nextOffset: number | null }> {
  const { offset = 0, limit = 24 } = opts;
  const where: SQL[] = [];
  if (opts.category) where.push(eq(listings.category, opts.category));
  if (opts.ownerId) where.push(eq(listings.ownerId, opts.ownerId));
  if (opts.followedBy) where.push(sql`${listings.ownerId} in (select ${follows.followingId} from ${follows} where ${follows.followerId} = ${opts.followedBy})`);
  if (opts.featured) where.push(eq(listings.featured, true));
  if (opts.ids) where.push(opts.ids.length ? inArray(listings.id, opts.ids) : sql`false`);
  if (opts.tag) where.push(sql`${opts.tag} = any(${listings.tags})`);
  if (opts.q) {
    const p = likePattern(opts.q);
    where.push(
      or(
        ilike(listings.name, p),
        ilike(listings.tagline, p),
        ilike(listings.description, p),
        sql`exists(select 1 from unnest(${listings.tags}) t where t ilike ${p})`,
      )!,
    );
  }
  const order =
    opts.sort === "new"
      ? [desc(listings.createdAt)]
      : opts.sort === "featured"
        ? [desc(listings.featured), desc(listings.upvoteCount), desc(listings.createdAt)]
        : [desc(listings.upvoteCount), desc(listings.createdAt)];

  const rows = await db
    .select(listingColumns(opts.viewerId))
    .from(listings)
    .innerJoin(users, eq(users.id, listings.ownerId))
    .where(and(...where))
    .orderBy(...order)
    .limit(limit + 1)
    .offset(offset);
  return { listings: rows.slice(0, limit), nextOffset: rows.length > limit ? offset + limit : null };
}

export type ListingDetail = ListingCardData & {
  description: string;
  links: SocialLinks;
  ownerId: string;
  updatedAt: Date;
};

export async function getListing(slug: string, viewerId: string | null): Promise<ListingDetail | null> {
  const [row] = await db
    .select({
      ...listingColumns(viewerId),
      description: listings.description,
      links: listings.links,
      ownerId: listings.ownerId,
      updatedAt: listings.updatedAt,
    })
    .from(listings)
    .innerJoin(users, eq(users.id, listings.ownerId))
    .where(eq(listings.slug, slug))
    .limit(1);
  return row ?? null;
}

/** Featured listings for the discovery sidebar (falls back to the most upvoted). */
export async function getFeaturedListings(limit = 2) {
  return db
    .select({
      id: listings.id,
      slug: listings.slug,
      name: listings.name,
      tagline: listings.tagline,
      category: listings.category,
      logoUrl: listings.logoUrl,
      featured: listings.featured,
    })
    .from(listings)
    .orderBy(desc(listings.featured), desc(listings.upvoteCount), desc(listings.createdAt))
    .limit(limit);
}

export async function getCategoryCounts() {
  const rows = await db
    .select({ category: listings.category, n: sql<number>`count(*)::int` })
    .from(listings)
    .groupBy(listings.category);
  return Object.fromEntries(rows.map((r) => [r.category, Number(r.n)])) as Partial<Record<ListingCategory, number>>;
}
