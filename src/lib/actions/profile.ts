"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { destroyOtherSessions, forgetCachedViewer, hashPassword, requireViewer, verifyPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import {
  fail,
  isReservedUsername,
  optionalUrl,
  ownMediaUrl,
  socialLinksSchema,
  USERNAME_RE,
  validate,
  type ActionResult,
} from "@/lib/validation";

const profileSchema = z.object({
  displayName: z.string().trim().min(2, "Enter your name").max(60),
  username: z.string().trim().toLowerCase().regex(USERNAME_RE, "3–24 characters: lowercase letters, numbers and underscores"),
  headline: z.string().trim().max(100).default(""),
  bio: z.string().trim().max(1500).default(""),
  location: z.string().trim().max(80).default(""),
  avatarUrl: ownMediaUrl,
  coverUrl: ownMediaUrl,
  website: optionalUrl,
  links: socialLinksSchema,
  skills: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
});

export async function updateProfile(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/settings/profile");
  const v = validate(profileSchema, input);
  if (!v.ok) return v;
  const d = v.data;
  if (d.username !== viewer.username) {
    if (isReservedUsername(d.username)) return fail("That username is reserved.", { username: "That username is reserved" });
    const [taken] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.username, d.username), ne(users.id, viewer.id)));
    if (taken) return fail("That username is taken.", { username: "That username is taken" });
  }
  await db
    .update(users)
    .set({
      ...d,
      location: d.location || null,
      skills: [...new Set(d.skills)],
      interests: [...new Set(d.interests)],
      updatedAt: new Date(),
    })
    .where(eq(users.id, viewer.id));
  forgetCachedViewer({ userId: viewer.id });
  revalidatePath("/", "layout");
  return { ok: true, url: `/u/${d.username}` };
}

const passwordSchema = z.object({
  current: z.string().max(200).optional().default(""),
  next: z.string().min(8, "Use at least 8 characters").max(200),
});

export async function changePassword(input: z.input<typeof passwordSchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  const v = validate(passwordSchema, input);
  if (!v.ok) return v;
  const limited = await rateLimit(`password:${viewer.id}`, 10, 3600);
  if (!limited.ok) return fail(limited.message);
  const [u] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, viewer.id));
  if (!u) return fail("Your account could not be found.");
  // An account without a password yet: being signed in is
  // enough to add one. Everyone else proves they know the current one.
  if (u.hash) {
    if (!v.data.current) return fail("Enter your current password.", { current: "Enter your current password" });
    if (!(await verifyPassword(v.data.current, u.hash))) return fail("Your current password is incorrect.", { current: "Incorrect password" });
  }
  await db.update(users).set({ passwordHash: await hashPassword(v.data.next) }).where(eq(users.id, viewer.id));
  // Anyone else holding a session for this account is signed out.
  await destroyOtherSessions(viewer.id);
  return { ok: true };
}
