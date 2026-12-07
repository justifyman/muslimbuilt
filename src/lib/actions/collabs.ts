"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import {
  collabInterests,
  collaborations,
  COLLAB_TYPES,
  COMPENSATIONS,
  CONTACT_METHODS,
  LOCATION_TYPES,
  saves,
} from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { canEditProject } from "@/lib/queries/projects";
import { excerpt } from "@/lib/utils";
import { fail, normalizeUrl, validate, type ActionResult } from "@/lib/validation";
import { limitCreate } from "@/lib/rate-limit";

const collabSchema = z
  .object({
    title: z.string().trim().min(5, "Give your request a clear title").max(140),
    description: z.string().trim().min(30, "Describe the project and what you need (30+ characters)").max(10000),
    roles: z.array(z.string().trim().min(1).max(40)).min(1, "Add at least one role or skill").max(10),
    collabType: z.enum(COLLAB_TYPES),
    compensation: z.enum(COMPENSATIONS),
    locationType: z.enum(LOCATION_TYPES),
    location: z.string().trim().max(80).optional().default(""),
    contactMethod: z.enum(CONTACT_METHODS),
    contactValue: z.string().trim().max(300).optional().default(""),
    projectId: z.string().optional().nullable(),
  })
  .superRefine((d, ctx) => {
    if (d.locationType !== "remote" && !d.location) {
      ctx.addIssue({ code: "custom", path: ["location"], message: "Where is this based?" });
    }
    if (d.contactMethod === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.contactValue)) {
      ctx.addIssue({ code: "custom", path: ["contactValue"], message: "Enter a valid email address" });
    }
    if (d.contactMethod === "link") {
      try {
        new URL(normalizeUrl(d.contactValue));
        if (!d.contactValue.includes(".")) throw new Error();
      } catch {
        ctx.addIssue({ code: "custom", path: ["contactValue"], message: "Enter a valid application link" });
      }
    }
  });

function contactValueFor(d: z.output<typeof collabSchema>) {
  if (d.contactMethod === "in_app") return null;
  return d.contactMethod === "link" ? normalizeUrl(d.contactValue) : d.contactValue;
}

export async function createCollab(input: z.input<typeof collabSchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/collaborations/new");
  const v = validate(collabSchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("collab", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  if (d.projectId && !(await canEditProject(d.projectId, viewer.id))) return fail("You can only link projects you work on.");
  const [c] = await db
    .insert(collaborations)
    .values({
      authorId: viewer.id,
      projectId: d.projectId || null,
      title: d.title,
      description: d.description,
      roles: [...new Set(d.roles)],
      collabType: d.collabType,
      compensation: d.compensation,
      locationType: d.locationType,
      location: d.locationType === "remote" ? d.location || null : d.location,
      contactMethod: d.contactMethod,
      contactValue: contactValueFor(d),
    })
    .returning({ id: collaborations.id });
  revalidatePath("/", "layout");
  return { ok: true, url: `/collaborations/${c!.id}` };
}

async function ownCollab(id: string) {
  const viewer = await requireViewer();
  const [c] = await db.select({ authorId: collaborations.authorId }).from(collaborations).where(eq(collaborations.id, id));
  if (!c) return { error: "That request no longer exists." } as const;
  if (c.authorId !== viewer.id && viewer.role !== "admin") return { error: "You can only manage your own requests." } as const;
  return { viewer } as const;
}

export async function updateCollab(id: string, input: z.input<typeof collabSchema>): Promise<ActionResult> {
  const own = await ownCollab(id);
  if ("error" in own) return fail(own.error!);
  const v = validate(collabSchema, input);
  if (!v.ok) return v;
  const d = v.data;
  if (d.projectId && !(await canEditProject(d.projectId, own.viewer.id))) return fail("You can only link projects you work on.");
  await db
    .update(collaborations)
    .set({
      projectId: d.projectId || null,
      title: d.title,
      description: d.description,
      roles: [...new Set(d.roles)],
      collabType: d.collabType,
      compensation: d.compensation,
      locationType: d.locationType,
      location: d.location || null,
      contactMethod: d.contactMethod,
      contactValue: contactValueFor(d),
      updatedAt: new Date(),
    })
    .where(eq(collaborations.id, id));
  revalidatePath("/", "layout");
  return { ok: true, url: `/collaborations/${id}` };
}

export async function setCollabStatus(id: string, status: "open" | "closed"): Promise<ActionResult> {
  const own = await ownCollab(id);
  if ("error" in own) return fail(own.error!);
  await db
    .update(collaborations)
    .set({ status: status === "closed" ? "closed" : "open", updatedAt: new Date() })
    .where(eq(collaborations.id, id));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCollab(id: string): Promise<ActionResult> {
  const own = await ownCollab(id);
  if ("error" in own) return fail(own.error!);
  await db.transaction(async (tx) => {
    await tx.delete(saves).where(and(eq(saves.targetType, "collaboration"), eq(saves.targetId, id)));
    await tx.delete(collaborations).where(eq(collaborations.id, id));
  });
  revalidatePath("/", "layout");
  return { ok: true, url: "/collaborations" };
}

export async function expressInterest(id: string, message: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to express interest.");
  const text = typeof message === "string" ? message.trim().slice(0, 2000) : "";
  if (text.length < 10) return fail("Tell them a little about yourself (10+ characters).");
  const limited = await limitCreate("interest", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const [c] = await db
    .select({ authorId: collaborations.authorId, title: collaborations.title, status: collaborations.status })
    .from(collaborations)
    .where(eq(collaborations.id, id));
  if (!c) return fail("That request no longer exists.");
  if (c.status !== "open") return fail("This collaboration is closed.");
  if (c.authorId === viewer.id) return fail("This is your own request.");

  await db
    .insert(collabInterests)
    .values({ collabId: id, userId: viewer.id, message: text })
    .onConflictDoUpdate({ target: [collabInterests.collabId, collabInterests.userId], set: { message: text } });
  await db
    .update(collaborations)
    .set({ interestCount: sql`(select count(*) from ${collabInterests} where ${collabInterests.collabId} = ${id})::int` })
    .where(eq(collaborations.id, id));
  await notify({
    userId: c.authorId,
    actorId: viewer.id,
    type: "collab_interest",
    subject: c.title,
    excerpt: excerpt(text, 200),
    link: `/collaborations/${id}#interested`,
  });
  refresh();
  return { ok: true };
}

export async function withdrawInterest(id: string): Promise<ActionResult> {
  const viewer = await requireViewer();
  await db.delete(collabInterests).where(and(eq(collabInterests.collabId, id), eq(collabInterests.userId, viewer.id)));
  await db
    .update(collaborations)
    .set({ interestCount: sql`(select count(*) from ${collabInterests} where ${collabInterests.collabId} = ${id})::int` })
    .where(eq(collaborations.id, id));
  refresh();
  return { ok: true };
}
