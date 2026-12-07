import "server-only";
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  projectContributors,
  projects,
  projectUpvotes,
  users,
  type LinkItem,
  type Media,
  type ProjectStatus,
} from "@/db/schema";
import { likePattern, ref, savedByViewer, type UserRef, userRefColumns } from "./shared";

export type ProjectCardData = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  cover: Media | null;
  category: string;
  tags: string[];
  status: ProjectStatus;
  commentCount: number;
  saveCount: number;
  upvoteCount: number;
  createdAt: Date;
  updatedAt: Date;
  owner: UserRef;
  contributorCount: number;
  saved: boolean;
  upvoted: boolean;
};

function projectColumns(viewerId: string | null) {
  return {
    id: projects.id,
    slug: projects.slug,
    title: projects.title,
    summary: projects.summary,
    cover: projects.cover,
    category: projects.category,
    tags: projects.tags,
    status: projects.status,
    commentCount: projects.commentCount,
    saveCount: projects.saveCount,
    upvoteCount: projects.upvoteCount,
    createdAt: projects.createdAt,
    updatedAt: projects.updatedAt,
    owner: userRefColumns,
    contributorCount: sql<number>`(select count(*) from ${projectContributors} where ${projectContributors.projectId} = ${ref(projects.id)})::int`,
    saved: savedByViewer("project", projects.id, viewerId),
    upvoted: viewerId
      ? sql<boolean>`exists(select 1 from ${projectUpvotes} where ${projectUpvotes.projectId} = ${ref(projects.id)} and ${projectUpvotes.userId} = ${viewerId})`
      : sql<boolean>`false`,
  };
}

export async function listProjects(opts: {
  viewerId: string | null;
  status?: ProjectStatus;
  category?: string;
  q?: string;
  tag?: string;
  /** Projects owned by OR contributed to by this user. */
  userId?: string;
  ids?: string[];
  sort?: "new" | "popular" | "updated";
  offset?: number;
  limit?: number;
}): Promise<{ projects: ProjectCardData[]; nextOffset: number | null }> {
  const { offset = 0, limit = 18 } = opts;
  const where: SQL[] = [];
  if (opts.status) where.push(eq(projects.status, opts.status));
  if (opts.ids) where.push(opts.ids.length ? inArray(projects.id, opts.ids) : sql`false`);
  if (opts.category) where.push(eq(projects.category, opts.category));
  if (opts.tag) where.push(sql`${opts.tag} = any(${projects.tags})`);
  if (opts.userId) {
    where.push(
      or(
        eq(projects.ownerId, opts.userId),
        sql`${projects.id} in (select ${projectContributors.projectId} from ${projectContributors} where ${projectContributors.userId} = ${opts.userId})`,
      )!,
    );
  }
  if (opts.q) {
    const p = likePattern(opts.q);
    where.push(
      or(
        ilike(projects.title, p),
        ilike(projects.summary, p),
        ilike(projects.description, p),
        sql`exists(select 1 from unnest(${projects.tags}) t where t ilike ${p})`,
      )!,
    );
  }
  const order =
    opts.sort === "popular"
      ? [desc(projects.upvoteCount), desc(sql`(${projects.saveCount} * 2 + ${projects.commentCount})`), desc(projects.createdAt)]
      : opts.sort === "updated"
        ? [desc(projects.updatedAt)]
        : [desc(projects.createdAt)];
  const rows = await db
    .select(projectColumns(opts.viewerId))
    .from(projects)
    .innerJoin(users, eq(users.id, projects.ownerId))
    .where(and(...where))
    .orderBy(...order)
    .limit(limit + 1)
    .offset(offset);
  return { projects: rows.slice(0, limit), nextOffset: rows.length > limit ? offset + limit : null };
}

export type ProjectDetail = ProjectCardData & {
  description: string;
  images: Media[];
  links: LinkItem[];
  ownerId: string;
  contributors: (UserRef & { role: string })[];
};

export async function getProject(slug: string, viewerId: string | null): Promise<ProjectDetail | null> {
  const [row] = await db
    .select({
      ...projectColumns(viewerId),
      description: projects.description,
      images: projects.images,
      links: projects.links,
      ownerId: projects.ownerId,
    })
    .from(projects)
    .innerJoin(users, eq(users.id, projects.ownerId))
    .where(eq(projects.slug, slug))
    .limit(1);
  if (!row) return null;
  const contributors = await db
    .select({ ...userRefColumns, role: projectContributors.role })
    .from(projectContributors)
    .innerJoin(users, eq(users.id, projectContributors.userId))
    .where(eq(projectContributors.projectId, row.id))
    .orderBy(asc(projectContributors.createdAt));
  return { ...row, contributors };
}

/** Projects a user owns or contributes to — for "attach to project" pickers. */
export async function getUserProjectsLite(userId: string) {
  return db
    .select({ id: projects.id, slug: projects.slug, title: projects.title })
    .from(projects)
    .where(
      or(
        eq(projects.ownerId, userId),
        sql`${projects.id} in (select ${projectContributors.projectId} from ${projectContributors} where ${projectContributors.userId} = ${userId})`,
      ),
    )
    .orderBy(desc(projects.updatedAt));
}

export async function canEditProject(projectId: string, userId: string) {
  const [row] = await db
    .select({ ownerId: projects.ownerId })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!row) return false;
  if (row.ownerId === userId) return true;
  const [c] = await db
    .select({ userId: projectContributors.userId })
    .from(projectContributors)
    .where(and(eq(projectContributors.projectId, projectId), eq(projectContributors.userId, userId)))
    .limit(1);
  return !!c;
}
