"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { comments, PROJECT_STATUSES, projectContributors, projects, projectUpvotes, saves, users } from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { uniqueSlug } from "@/lib/slug";
import { fail, mediaSchema, requiredUrl, tagsField, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

const projectSchema = z.object({
  title: z.string().trim().min(2, "Give your project a title").max(100),
  summary: z.string().trim().min(10, "Summarise the project in a sentence (10+ characters)").max(200),
  description: z.string().trim().max(20000).default(""),
  cover: mediaSchema.nullable().optional(),
  images: z.array(mediaSchema).max(12).default([]),
  category: z.string().trim().min(1, "Choose a category").max(40),
  tags: tagsField,
  status: z.enum(PROJECT_STATUSES),
  links: z
    .array(z.object({ label: z.string().trim().min(1, "Label your link").max(40), url: requiredUrl }))
    .max(8)
    .default([]),
  contributors: z
    .array(z.object({ username: z.string().trim().toLowerCase().max(24), role: z.string().trim().max(40).default("Contributor") }))
    .max(20)
    .default([]),
});

async function resolveContributors(list: { username: string; role: string }[], ownerId: string) {
  const names = [...new Set(list.map((c) => c.username.replace(/^@/, "")).filter(Boolean))];
  if (!names.length) return { rows: [] as { userId: string; role: string }[], missing: [] as string[] };
  const found = await db.select({ id: users.id, username: users.username }).from(users).where(inArray(users.username, names));
  const byName = new Map(found.map((u) => [u.username, u.id]));
  const missing = names.filter((n) => !byName.has(n));
  const rows = list
    .map((c) => ({ userId: byName.get(c.username.replace(/^@/, "")), role: c.role || "Contributor" }))
    .filter((r): r is { userId: string; role: string } => !!r.userId && r.userId !== ownerId);
  return { rows: [...new Map(rows.map((r) => [r.userId, r])).values()], missing };
}

export async function createProject(input: z.input<typeof projectSchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/projects/new");
  const v = validate(projectSchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("project", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  const { rows: contributors, missing } = await resolveContributors(d.contributors, viewer.id);
  if (missing.length) return fail(`No users found for: ${missing.map((m) => `@${m}`).join(", ")}`, { contributors: "Unknown username" });
  const slug = await uniqueSlug(projects, projects.slug, d.title);

  const id = await db.transaction(async (tx) => {
    const [p] = await tx
      .insert(projects)
      .values({
        slug,
        ownerId: viewer.id,
        title: d.title,
        summary: d.summary,
        description: d.description,
        cover: d.cover ?? d.images[0] ?? null,
        images: d.images,
        category: d.category,
        tags: d.tags,
        status: d.status,
        links: d.links,
      })
      .returning({ id: projects.id });
    if (contributors.length) {
      await tx.insert(projectContributors).values(contributors.map((c) => ({ projectId: p!.id, ...c })));
    }
    return p!.id;
  });
  for (const c of contributors) {
    await notify({ userId: c.userId, actorId: viewer.id, type: "contributor", subject: d.title, link: `/projects/${slug}` });
  }
  void id;
  revalidatePath("/", "layout");
  return { ok: true, url: `/projects/${slug}` };
}

export async function updateProject(id: string, input: z.input<typeof projectSchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [p] = await db.select({ ownerId: projects.ownerId, slug: projects.slug }).from(projects).where(eq(projects.id, id));
  if (!p) return fail("That project no longer exists.");
  const isOwner = p.ownerId === viewer.id;
  const [contrib] = await db
    .select({ userId: projectContributors.userId })
    .from(projectContributors)
    .where(and(eq(projectContributors.projectId, id), eq(projectContributors.userId, viewer.id)));
  if (!isOwner && !contrib) return fail("Only the project's team can edit it.");

  const v = validate(projectSchema, input);
  if (!v.ok) return v;
  const d = v.data;
  const { rows: contributors, missing } = await resolveContributors(d.contributors, p.ownerId);
  if (missing.length) return fail(`No users found for: ${missing.map((m) => `@${m}`).join(", ")}`, { contributors: "Unknown username" });

  const before = await db
    .select({ userId: projectContributors.userId })
    .from(projectContributors)
    .where(eq(projectContributors.projectId, id));
  await db.transaction(async (tx) => {
    await tx
      .update(projects)
      .set({
        title: d.title,
        summary: d.summary,
        description: d.description,
        cover: d.cover ?? d.images[0] ?? null,
        images: d.images,
        category: d.category,
        tags: d.tags,
        status: d.status,
        links: d.links,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id));
    // Only the owner manages the team.
    if (isOwner) {
      await tx.delete(projectContributors).where(eq(projectContributors.projectId, id));
      if (contributors.length) {
        await tx.insert(projectContributors).values(contributors.map((c) => ({ projectId: id, ...c })));
      }
    }
  });
  if (isOwner) {
    const prev = new Set(before.map((b) => b.userId));
    for (const c of contributors.filter((c) => !prev.has(c.userId))) {
      await notify({ userId: c.userId, actorId: viewer.id, type: "contributor", subject: d.title, link: `/projects/${p.slug}` });
    }
  }
  revalidatePath("/", "layout");
  return { ok: true, url: `/projects/${p.slug}` };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  const [p] = await db.select({ ownerId: projects.ownerId }).from(projects).where(eq(projects.id, id));
  if (!p) return fail("That project no longer exists.");
  if (p.ownerId !== viewer.id && viewer.role !== "admin") return fail("Only the project owner can delete it.");
  await db.transaction(async (tx) => {
    await tx.delete(comments).where(and(eq(comments.targetType, "project"), eq(comments.targetId, id)));
    await tx.delete(saves).where(and(eq(saves.targetType, "project"), eq(saves.targetId, id)));
    await tx.delete(projects).where(eq(projects.id, id));
  });
  revalidatePath("/", "layout");
  return { ok: true, url: "/projects" };
}

export async function toggleProjectUpvote(id: string): Promise<ActionResult<{ upvoted: boolean; count: number }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to upvote.");
  const [p] = await db.select({ id: projects.id }).from(projects).where(eq(projects.id, id));
  if (!p) return fail("That project no longer exists.");
  const removed = await db
    .delete(projectUpvotes)
    .where(and(eq(projectUpvotes.projectId, id), eq(projectUpvotes.userId, viewer.id)))
    .returning();
  if (!removed.length) await db.insert(projectUpvotes).values({ projectId: id, userId: viewer.id }).onConflictDoNothing();
  const [row] = await db
    .update(projects)
    .set({ upvoteCount: sql`(select count(*) from ${projectUpvotes} where ${projectUpvotes.projectId} = ${id})::int` })
    .where(eq(projects.id, id))
    .returning({ count: projects.upvoteCount });
  return { ok: true, data: { upvoted: !removed.length, count: row!.count } };
}
