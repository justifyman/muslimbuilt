import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { opportunities, users, type OpportunityType } from "@/db/schema";
import { likePattern, savedByViewer, userRefColumns } from "./shared";

function oppColumns(viewerId: string | null) {
  return {
    id: opportunities.id,
    slug: opportunities.slug,
    title: opportunities.title,
    organization: opportunities.organization,
    type: opportunities.type,
    summary: opportunities.summary,
    deadline: opportunities.deadline,
    location: opportunities.location,
    isRemote: opportunities.isRemote,
    compensation: opportunities.compensation,
    cover: opportunities.cover,
    tags: opportunities.tags,
    featured: opportunities.featured,
    createdAt: opportunities.createdAt,
    /** Whole days until the deadline (0 = closes today, negative = closed), computed by the database clock. */
    daysLeft: sql<number | null>`case when ${opportunities.deadline} is null then null else floor(extract(epoch from (${opportunities.deadline} - now())) / 86400)::int end`,
    saved: savedByViewer("opportunity", opportunities.id, viewerId),
  };
}

export type OpportunityCardData = Awaited<ReturnType<typeof listOpportunities>>["opportunities"][number];

export async function listOpportunities(opts: {
  viewerId: string | null;
  type?: OpportunityType;
  q?: string;
  remote?: boolean;
  includeExpired?: boolean;
  postedBy?: string;
  ids?: string[];
  sort?: "deadline" | "new";
  offset?: number;
  limit?: number;
}) {
  const { offset = 0, limit = 20 } = opts;
  const where: SQL[] = [];
  if (opts.type) where.push(eq(opportunities.type, opts.type));
  if (opts.ids) where.push(opts.ids.length ? inArray(opportunities.id, opts.ids) : sql`false`);
  if (opts.remote) where.push(eq(opportunities.isRemote, true));
  if (opts.postedBy) where.push(eq(opportunities.postedBy, opts.postedBy));
  if (!opts.includeExpired) where.push(or(isNull(opportunities.deadline), gte(opportunities.deadline, sql`now()`))!);
  if (opts.q) {
    const p = likePattern(opts.q);
    where.push(
      or(ilike(opportunities.title, p), ilike(opportunities.organization, p), ilike(opportunities.summary, p))!,
    );
  }
  const order =
    opts.sort === "new"
      ? [desc(opportunities.createdAt)]
      : [desc(opportunities.featured), sql`${opportunities.deadline} asc nulls last`, desc(opportunities.createdAt)];
  const rows = await db
    .select(oppColumns(opts.viewerId))
    .from(opportunities)
    .where(and(...where))
    .orderBy(...order)
    .limit(limit + 1)
    .offset(offset);
  return { opportunities: rows.slice(0, limit), nextOffset: rows.length > limit ? offset + limit : null };
}

export async function getOpportunity(slug: string, viewerId: string | null) {
  const [row] = await db
    .select({
      ...oppColumns(viewerId),
      description: opportunities.description,
      eligibility: opportunities.eligibility,
      applyUrl: opportunities.applyUrl,
      postedById: opportunities.postedBy,
      updatedAt: opportunities.updatedAt,
      poster: userRefColumns,
    })
    .from(opportunities)
    .leftJoin(users, eq(users.id, opportunities.postedBy))
    .where(eq(opportunities.slug, slug))
    .limit(1);
  if (!row) return null;
  return { ...row, poster: row.poster?.id ? row.poster : null };
}

export async function getClosingSoon(limit = 4, viewerId: string | null = null) {
  return db
    .select(oppColumns(viewerId))
    .from(opportunities)
    .where(gte(opportunities.deadline, sql`now()`))
    .orderBy(asc(opportunities.deadline))
    .limit(limit);
}
