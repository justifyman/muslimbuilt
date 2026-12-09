"use server";

import { and, eq } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { OPPORTUNITY_TYPES, opportunities, saves } from "@/db/schema";
import { requireViewer } from "@/lib/auth";
import { uniqueSlug } from "@/lib/slug";
import { fail, mediaSchema, requiredUrl, tagsField, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

const oppSchema = z.object({
  title: z.string().trim().min(5, "Enter a title").max(140),
  organization: z.string().trim().min(2, "Who is offering this?").max(100),
  type: z.enum(OPPORTUNITY_TYPES, { error: "Choose a type" }),
  summary: z.string().trim().min(20, "Summarise it in a sentence or two (20+ characters)").max(300),
  description: z.string().trim().max(20000).default(""),
  eligibility: z.string().trim().max(5000).default(""),
  deadline: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? new Date(`${v}T23:59:59Z`) : null))
    .refine((d) => d === null || !Number.isNaN(d.getTime()), "Enter a valid date"),
  location: z.string().trim().max(80).optional().default(""),
  isRemote: z.boolean().default(false),
  compensation: z.string().trim().max(80).optional().default(""),
  applyUrl: requiredUrl,
  cover: mediaSchema.nullable().optional(),
  tags: tagsField,
});

export async function createOpportunity(input: z.input<typeof oppSchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/opportunities/new");
  const v = validate(oppSchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("opportunity", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  if (d.deadline && d.deadline.getTime() < Date.now()) return fail("The deadline has already passed.", { deadline: "Must be in the future" });
  const slug = await uniqueSlug(opportunities, opportunities.slug, `${d.title} ${d.organization}`);
  await db.insert(opportunities).values({
    slug,
    postedBy: viewer.id,
    ...d,
    location: d.location || null,
    compensation: d.compensation || null,
    cover: d.cover ?? null,
  });
  revalidatePath("/", "layout");
  return { ok: true, url: `/opportunities/${slug}` };
}

async function ownOpp(id: string) {
  const viewer = await requireViewer();
  const [o] = await db
    .select({ postedBy: opportunities.postedBy, slug: opportunities.slug })
    .from(opportunities)
    .where(eq(opportunities.id, id));
  if (!o) return { error: "That opportunity no longer exists." } as const;
  if (o.postedBy !== viewer.id && viewer.role !== "admin") return { error: "You can only manage opportunities you posted." } as const;
  return { viewer, opp: o } as const;
}

export async function updateOpportunity(id: string, input: z.input<typeof oppSchema>): Promise<ActionResult> {
  const own = await ownOpp(id);
  if ("error" in own) return fail(own.error!);
  const v = validate(oppSchema, input);
  if (!v.ok) return v;
  const d = v.data;
  await db
    .update(opportunities)
    .set({ ...d, location: d.location || null, compensation: d.compensation || null, cover: d.cover ?? null, updatedAt: new Date() })
    .where(eq(opportunities.id, id));
  revalidatePath("/", "layout");
  return { ok: true, url: `/opportunities/${own.opp.slug}` };
}

export async function deleteOpportunity(id: string): Promise<ActionResult> {
  const own = await ownOpp(id);
  if ("error" in own) return fail(own.error!);
  await db.transaction(async (tx) => {
    await tx.delete(saves).where(and(eq(saves.targetType, "opportunity"), eq(saves.targetId, id)));
    await tx.delete(opportunities).where(eq(opportunities.id, id));
  });
  revalidatePath("/", "layout");
  return { ok: true, url: "/opportunities" };
}

export async function setOpportunityFeatured(id: string, featured: boolean): Promise<ActionResult> {
  const viewer = await requireViewer();
  if (viewer.role !== "admin") return fail("Only muslimbuilt curators can feature opportunities.");
  await db.update(opportunities).set({ featured }).where(eq(opportunities.id, id));
  refresh();
  return { ok: true };
}
