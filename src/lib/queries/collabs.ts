import "server-only";
import { and, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  collabInterests,
  collaborations,
  COLLAB_TYPES,
  COMPENSATIONS,
  LOCATION_TYPES,
  projects,
  users,
} from "@/db/schema";
import { likePattern, ref, savedByViewer, userRefColumns } from "./shared";

export type CollabType = (typeof COLLAB_TYPES)[number];
export type Compensation = (typeof COMPENSATIONS)[number];
export type LocationType = (typeof LOCATION_TYPES)[number];

function collabColumns(viewerId: string | null) {
  return {
    id: collaborations.id,
    title: collaborations.title,
    description: collaborations.description,
    roles: collaborations.roles,
    collabType: collaborations.collabType,
    compensation: collaborations.compensation,
    locationType: collaborations.locationType,
    location: collaborations.location,
    status: collaborations.status,
    interestCount: collaborations.interestCount,
    createdAt: collaborations.createdAt,
    author: userRefColumns,
    project: { slug: projects.slug, title: projects.title },
    interested: viewerId
      ? sql<boolean>`exists(select 1 from ${collabInterests} where ${collabInterests.collabId} = ${ref(collaborations.id)} and ${collabInterests.userId} = ${viewerId})`
      : sql<boolean>`false`,
    saved: savedByViewer("collaboration", collaborations.id, viewerId),
  };
}

export type CollabCardData = Awaited<ReturnType<typeof listCollabs>>["collabs"][number];

export async function listCollabs(opts: {
  viewerId: string | null;
  q?: string;
  collabType?: CollabType;
  compensation?: Compensation;
  locationType?: LocationType;
  authorId?: string;
  projectId?: string;
  includeClosed?: boolean;
  ids?: string[];
  offset?: number;
  limit?: number;
}) {
  const { offset = 0, limit = 20 } = opts;
  const where: SQL[] = [];
  if (!opts.includeClosed) where.push(eq(collaborations.status, "open"));
  if (opts.collabType) where.push(eq(collaborations.collabType, opts.collabType));
  if (opts.ids) where.push(opts.ids.length ? inArray(collaborations.id, opts.ids) : sql`false`);
  if (opts.compensation) where.push(eq(collaborations.compensation, opts.compensation));
  if (opts.locationType) where.push(eq(collaborations.locationType, opts.locationType));
  if (opts.authorId) where.push(eq(collaborations.authorId, opts.authorId));
  if (opts.projectId) where.push(eq(collaborations.projectId, opts.projectId));
  if (opts.q) {
    const p = likePattern(opts.q);
    where.push(
      or(
        ilike(collaborations.title, p),
        ilike(collaborations.description, p),
        sql`exists(select 1 from unnest(${collaborations.roles}) r where r ilike ${p})`,
      )!,
    );
  }
  const rows = await db
    .select(collabColumns(opts.viewerId))
    .from(collaborations)
    .innerJoin(users, eq(users.id, collaborations.authorId))
    .leftJoin(projects, eq(projects.id, collaborations.projectId))
    .where(and(...where))
    .orderBy(desc(collaborations.createdAt))
    .limit(limit + 1)
    .offset(offset);
  const collabs = rows.slice(0, limit).map((r) => ({ ...r, project: r.project?.slug ? r.project : null }));
  return { collabs, nextOffset: rows.length > limit ? offset + limit : null };
}

export async function getCollab(id: string, viewerId: string | null) {
  const [row] = await db
    .select({
      ...collabColumns(viewerId),
      authorId: collaborations.authorId,
      projectId: collaborations.projectId,
      contactMethod: collaborations.contactMethod,
      contactValue: collaborations.contactValue,
      updatedAt: collaborations.updatedAt,
    })
    .from(collaborations)
    .innerJoin(users, eq(users.id, collaborations.authorId))
    .leftJoin(projects, eq(projects.id, collaborations.projectId))
    .where(eq(collaborations.id, id))
    .limit(1);
  if (!row) return null;
  return { ...row, project: row.project?.slug ? row.project : null };
}

/** Everyone who expressed interest — only shown to the collaboration's author. */
export async function getCollabInterests(collabId: string) {
  return db
    .select({
      ...userRefColumns,
      headline: users.headline,
      skills: users.skills,
      message: collabInterests.message,
      createdAt: collabInterests.createdAt,
    })
    .from(collabInterests)
    .innerJoin(users, eq(users.id, collabInterests.userId))
    .where(eq(collabInterests.collabId, collabId))
    .orderBy(desc(collabInterests.createdAt));
}
