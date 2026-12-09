import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, ne, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";

export { hashPassword, verifyPassword } from "@/lib/password";

const SESSION_COOKIE = "muslimbuilt_session";
const SESSION_DAYS = 30;

export type Viewer = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: "member" | "admin";
  onboarded: boolean;
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/**
 * Recent session lookups, kept for a few seconds so a page doesn't spend a database round
 * trip on "who is this?" before it can start on anything else. Signing out, changing a
 * password or editing a profile clears the affected entries straight away.
 */
const SESSION_CACHE_MS = 30_000;
const SESSION_CACHE_MAX = 2_000;
const globalForSessions = globalThis as unknown as { __muslimbuiltSessions?: Map<string, { viewer: Viewer | null; at: number }> };
const sessionCache = (globalForSessions.__muslimbuiltSessions ??= new Map());

/** Drops cached lookups for one user (after a profile edit) or for one session token hash. */
export function forgetCachedViewer(match: { userId?: string; sessionHash?: string }) {
  if (match.sessionHash) sessionCache.delete(match.sessionHash);
  if (match.userId) for (const [key, entry] of sessionCache) if (entry.viewer?.id === match.userId) sessionCache.delete(key);
}

/** Creates a session row and sets the cookie. Call only from Server Actions / Route Handlers. */
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
    forgetCachedViewer({ sessionHash: hashToken(token) });
  }
  jar.delete(SESSION_COOKIE);
}

/** Signs the user out everywhere except this browser (e.g. after a password change). */
export async function destroyOtherSessions(userId: string) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const keep = token ? hashToken(token) : "";
  await db.delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.id, keep)));
  forgetCachedViewer({ userId });
}

/**
 * The signed-in user for this request, or null. Reads cookies, so any Server
 * Component calling it must sit behind a <Suspense> boundary.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const key = hashToken(token);
  const hit = sessionCache.get(key);
  if (hit && performance.now() - hit.at < SESSION_CACHE_MS) return hit.viewer;
  const [row] = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      role: users.role,
      onboarded: users.onboarded,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, key), gt(sessions.expiresAt, sql`now()`)))
    .limit(1);
  if (sessionCache.size >= SESSION_CACHE_MAX) sessionCache.delete(sessionCache.keys().next().value!);
  sessionCache.set(key, { viewer: row ?? null, at: performance.now() });
  return row ?? null;
});

/** Like getViewer, but redirects to the login page when signed out. */
export async function requireViewer(next?: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return viewer;
}
