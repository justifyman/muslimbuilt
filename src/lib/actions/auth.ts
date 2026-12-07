"use server";

import { eq, inArray, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { communities, communityMembers, follows, oauthAccounts, users } from "@/db/schema";
import { createSession, destroySession, hashPassword, requireViewer, verifyPassword } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { clientIp, rateLimitAll } from "@/lib/rate-limit";
import { fail, isReservedUsername, ownMediaUrl, safeRedirectPath, USERNAME_RE, validate, type ActionResult } from "@/lib/validation";

// Compared against when no account matches, so a wrong username takes as long
// as a wrong password and response times don't reveal which accounts exist.
let dummyHash: Promise<string> | undefined;

const signupSchema = z.object({
  displayName: z.string().trim().min(2, "Enter your name").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(USERNAME_RE, "3–24 characters: lowercase letters, numbers and underscores")
    .refine((u) => !isReservedUsername(u), "That username is reserved"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  password: z.string().min(8, "Use at least 8 characters").max(200),
  next: z.string().optional(),
});

export async function signup(input: z.input<typeof signupSchema>): Promise<ActionResult> {
  const v = validate(signupSchema, input);
  if (!v.ok) return v;
  const { email, username, displayName, password, next } = v.data;
  const limited = await rateLimitAll([[`signup:ip:${await clientIp()}`, 10, 3600]]);
  if (!limited.ok) return fail(limited.message);

  const existing = await db
    .select({ email: users.email, username: users.username })
    .from(users)
    .where(or(eq(users.email, email), eq(users.username, username)));
  if (existing.some((u) => u.email === email)) {
    return fail("An account with that email already exists.", { email: "An account with that email already exists" });
  }
  if (existing.some((u) => u.username === username)) {
    return fail("That username is taken.", { username: "That username is taken" });
  }

  const [user] = await db
    .insert(users)
    .values({ email, username, displayName, passwordHash: await hashPassword(password) })
    .returning({ id: users.id });
  await createSession(user!.id);
  const after = safeRedirectPath(next);
  return { ok: true, url: after === "/" ? "/onboarding" : `/onboarding?next=${encodeURIComponent(after)}` };
}

const loginSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
  next: z.string().optional(),
});

export async function login(input: z.input<typeof loginSchema>): Promise<ActionResult> {
  const v = validate(loginSchema, input);
  if (!v.ok) return v;
  const { identifier, password, next } = v.data;
  const limited = await rateLimitAll([
    [`login:account:${identifier.replace(/^@/, "")}`, 10, 15 * 60],
    [`login:ip:${await clientIp()}`, 50, 15 * 60],
  ]);
  if (!limited.ok) return fail(limited.message);
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash, onboarded: users.onboarded })
    .from(users)
    .where(or(eq(users.email, identifier), eq(users.username, identifier.replace(/^@/, ""))))
    .limit(1);
  dummyHash ??= hashPassword("bayin-timing-equaliser");
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash));
  if (user && !user.passwordHash) {
    // Made with "Continue with Google / Discord" and no password set yet.
    const linked = await db.select({ provider: oauthAccounts.provider }).from(oauthAccounts).where(eq(oauthAccounts.userId, user.id));
    const names = [...new Set(linked.map((l) => (l.provider === "google" ? "Google" : "Discord")))];
    return fail(`This account signs in with ${names.length ? names.join(" or ") : "Google or Discord"}. Use the button above.`);
  }
  if (!user || !valid) {
    return fail("That email/username and password don't match.");
  }
  await createSession(user.id);
  revalidatePath("/", "layout");
  return { ok: true, url: user.onboarded ? safeRedirectPath(next) : "/onboarding" };
}

export async function logout() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}

const onboardingSchema = z.object({
  headline: z.string().trim().max(100).optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
  location: z.string().trim().max(80).optional().default(""),
  avatarUrl: ownMediaUrl,
  interests: z.array(z.string().max(40)).max(12).default([]),
  skills: z.array(z.string().trim().max(40)).max(20).default([]),
  communityIds: z.array(z.string().max(32)).max(30).default([]),
  followIds: z.array(z.string().max(32)).max(50).default([]),
  next: z.string().optional(),
});

export async function completeOnboarding(input: z.input<typeof onboardingSchema>): Promise<ActionResult> {
  const viewer = await requireViewer();
  const v = validate(onboardingSchema, input);
  if (!v.ok) return v;
  const d = v.data;

  const newFollows = await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        headline: d.headline,
        bio: d.bio,
        location: d.location || null,
        ...(d.avatarUrl ? { avatarUrl: d.avatarUrl } : {}),
        interests: d.interests,
        skills: [...new Set(d.skills.filter(Boolean))],
        onboarded: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, viewer.id));

    if (d.communityIds.length) {
      const inserted = await tx
        .insert(communityMembers)
        .values(d.communityIds.map((communityId) => ({ communityId, userId: viewer.id })))
        .onConflictDoNothing()
        .returning({ communityId: communityMembers.communityId });
      if (inserted.length) {
        await tx
          .update(communities)
          .set({ memberCount: sql`${communities.memberCount} + 1` })
          .where(inArray(communities.id, inserted.map((r) => r.communityId)));
      }
    }
    const followIds = [...new Set(d.followIds)].filter((id) => id !== viewer.id);
    if (!followIds.length) return [];
    // Only people who weren't already followed get a notification.
    return tx
      .insert(follows)
      .values(followIds.map((followingId) => ({ followerId: viewer.id, followingId })))
      .onConflictDoNothing()
      .returning({ id: follows.followingId });
  });

  for (const { id } of newFollows) {
    await notify({ userId: id, actorId: viewer.id, type: "follow", link: `/u/${viewer.username}` });
  }
  revalidatePath("/", "layout");
  return { ok: true, url: safeRedirectPath(d.next) };
}
