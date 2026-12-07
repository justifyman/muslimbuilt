"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { communities, communityMembers } from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { isCommunityModerator } from "@/lib/queries/communities";
import { findUserByUsername } from "@/lib/queries/users";
import { slugify } from "@/lib/utils";
import { fail, ownMediaUrl, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

const communitySchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(50),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{3,40}$/, "3–40 lowercase letters, numbers or dashes")
    .optional(),
  description: z.string().trim().min(10, "Describe the community in a sentence or two").max(500),
  category: z.string().max(40).optional().nullable(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).default("#2f4fd1"),
  iconUrl: ownMediaUrl,
  bannerUrl: ownMediaUrl,
  rules: z
    .array(z.object({ title: z.string().trim().min(1).max(100), description: z.string().trim().max(500).optional() }))
    .max(15)
    .default([]),
});

async function syncMemberCount(communityId: string) {
  await db
    .update(communities)
    .set({ memberCount: sql`(select count(*) from ${communityMembers} where ${communityMembers.communityId} = ${communityId})::int` })
    .where(eq(communities.id, communityId));
}

export async function createCommunity(input: z.input<typeof communitySchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/communities/new");
  const v = validate(communitySchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("community", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  const slug = d.slug || slugify(d.name);
  if (slug.length < 3) return fail("Choose a longer URL name.", { slug: "Choose a longer URL name" });
  const [taken] = await db.select({ id: communities.id }).from(communities).where(eq(communities.slug, slug));
  if (taken) return fail("A community with that URL already exists.", { slug: "Already taken" });

  await db.transaction(async (tx) => {
    const [c] = await tx
      .insert(communities)
      .values({
        slug,
        name: d.name,
        description: d.description,
        category: d.category || null,
        color: d.color,
        iconUrl: d.iconUrl,
        bannerUrl: d.bannerUrl,
        rules: d.rules,
        createdBy: viewer.id,
        memberCount: 1,
      })
      .returning({ id: communities.id });
    await tx.insert(communityMembers).values({ communityId: c!.id, userId: viewer.id, role: "moderator" });
  });
  revalidatePath("/", "layout");
  return { ok: true, url: `/c/${slug}` };
}

export async function updateCommunity(id: string, input: z.input<typeof communitySchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  if (!(await isCommunityModerator(id, viewer.id)) && viewer.role !== "admin") {
    return fail("Only moderators can edit this community.");
  }
  const v = validate(communitySchema.omit({ slug: true }), input);
  if (!v.ok) return v;
  const d = v.data;
  const [c] = await db
    .update(communities)
    .set({
      name: d.name,
      description: d.description,
      category: d.category || null,
      color: d.color,
      iconUrl: d.iconUrl,
      bannerUrl: d.bannerUrl,
      rules: d.rules,
    })
    .where(eq(communities.id, id))
    .returning({ slug: communities.slug });
  revalidatePath("/", "layout");
  return { ok: true, url: `/c/${c!.slug}` };
}

export async function toggleMembership(communityId: string): Promise<ActionResult<{ joined: boolean; memberCount: number }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to join communities.");
  const [c] = await db.select({ id: communities.id }).from(communities).where(eq(communities.id, communityId));
  if (!c) return fail("That community no longer exists.");

  const [membership] = await db
    .select({ role: communityMembers.role })
    .from(communityMembers)
    .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.userId, viewer.id)));

  let joined: boolean;
  if (membership) {
    if (membership.role === "moderator") {
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(communityMembers)
        .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.role, "moderator")));
      if (Number(n) <= 1) return fail("You're the only moderator. Add another moderator before leaving.");
    }
    await db
      .delete(communityMembers)
      .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.userId, viewer.id)));
    joined = false;
  } else {
    await db.insert(communityMembers).values({ communityId, userId: viewer.id }).onConflictDoNothing();
    joined = true;
  }
  await syncMemberCount(communityId);
  const [{ memberCount }] = await db
    .select({ memberCount: communities.memberCount })
    .from(communities)
    .where(eq(communities.id, communityId));
  revalidatePath("/", "layout");
  return { ok: true, data: { joined, memberCount } };
}

export async function addModerator(communityId: string, username: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  if (!(await isCommunityModerator(communityId, viewer.id)) && viewer.role !== "admin") {
    return fail("Only moderators can add moderators.");
  }
  const user = await findUserByUsername(username);
  if (!user) return fail(`No one with the username @${username.replace(/^@/, "")}.`);
  await db
    .insert(communityMembers)
    .values({ communityId, userId: user.id, role: "moderator" })
    .onConflictDoUpdate({ target: [communityMembers.communityId, communityMembers.userId], set: { role: "moderator" } });
  await syncMemberCount(communityId);
  const [c] = await db.select({ name: communities.name, slug: communities.slug }).from(communities).where(eq(communities.id, communityId));
  await notify({ userId: user.id, actorId: viewer.id, type: "moderator", subject: c!.name, link: `/c/${c!.slug}` });
  refresh();
  return { ok: true };
}

export async function removeModerator(communityId: string, userId: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  if (!(await isCommunityModerator(communityId, viewer.id)) && viewer.role !== "admin") {
    return fail("Only moderators can remove moderators.");
  }
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(communityMembers)
    .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.role, "moderator")));
  if (Number(n) <= 1) return fail("A community needs at least one moderator.");
  await db
    .update(communityMembers)
    .set({ role: "member" })
    .where(and(eq(communityMembers.communityId, communityId), eq(communityMembers.userId, userId)));
  refresh();
  return { ok: true };
}
