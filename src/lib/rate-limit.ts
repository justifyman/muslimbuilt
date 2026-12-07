import "server-only";
import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

export type RateLimitResult = { ok: true } | { ok: false; retryAfter: number; message: string };

/**
 * Counts one hit against `key` in a fixed window and reports whether it is
 * within `limit`. One atomic upsert, so it is safe under concurrency and holds
 * across serverless instances.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  const window = sql`make_interval(secs => ${windowSeconds})`;
  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, resetAt: sql`now() + ${window}` })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.resetAt} <= now() then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} <= now() then now() + ${window} else ${rateLimits.resetAt} end`,
      },
    })
    .returning({
      count: rateLimits.count,
      retryAfter: sql<number>`greatest(1, ceil(extract(epoch from (${rateLimits.resetAt} - now()))))::int`,
    });

  // Occasionally clear out long-expired counters.
  if (Math.random() < 0.01) {
    await db.delete(rateLimits).where(sql`${rateLimits.resetAt} < now() - interval '1 day'`);
  }

  if (row!.count <= limit) return { ok: true };
  const minutes = Math.ceil(row!.retryAfter / 60);
  return {
    ok: false,
    retryAfter: row!.retryAfter,
    message: `Too many attempts. Please try again in ${minutes === 1 ? "a minute" : `${minutes} minutes`}.`,
  };
}

/** Checks several limits; the first one exceeded wins. */
export async function rateLimitAll(checks: [key: string, limit: number, windowSeconds: number][]): Promise<RateLimitResult> {
  for (const [key, limit, windowSeconds] of checks) {
    const r = await rateLimit(key, limit, windowSeconds);
    if (!r.ok) return r;
  }
  return { ok: true };
}

/** Best-effort client IP (set by Vercel and most reverse proxies). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** Per-user hourly caps on creating content, to blunt spam and abuse. */
export const CREATE_LIMITS = {
  post: 20,
  comment: 120,
  gallery: 30,
  listing: 10,
  project: 15,
  collab: 15,
  opportunity: 15,
  community: 5,
  interest: 30,
  upload: 120,
} as const;

export async function limitCreate(kind: keyof typeof CREATE_LIMITS, userId: string): Promise<RateLimitResult> {
  const r = await rateLimit(`create:${kind}:${userId}`, CREATE_LIMITS[kind], 3600);
  if (r.ok) return r;
  return { ...r, message: `You're posting very quickly. Please wait a little and try again.` };
}
