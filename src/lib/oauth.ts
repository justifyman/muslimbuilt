import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { oauthAccounts, OAUTH_PROVIDERS, users, type OAuthProvider } from "@/db/schema";
import { appUrl, slugify } from "@/lib/utils";
import { isReservedUsername, USERNAME_RE } from "@/lib/validation";

/**
 * "Continue with Google / Discord": a standard OAuth 2.0 authorization-code flow
 * with state + PKCE, handled by /api/auth/[provider] and its /callback.
 *
 * Each provider needs a client id and secret in the environment. Without them the
 * buttons are shown as "not configured" in development and hidden in production.
 */
type ProviderConfig = {
  label: string;
  authorizeUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  scope: string;
  extraParams?: Record<string, string>;
  env: { id: string; secret: string };
};

const PROVIDERS: Record<OAuthProvider, ProviderConfig> = {
  google: {
    label: "Google",
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userInfoUrl: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
    extraParams: { prompt: "select_account" },
    env: { id: "GOOGLE_CLIENT_ID", secret: "GOOGLE_CLIENT_SECRET" },
  },
  discord: {
    label: "Discord",
    authorizeUrl: "https://discord.com/oauth2/authorize",
    tokenUrl: "https://discord.com/api/oauth2/token",
    userInfoUrl: "https://discord.com/api/users/@me",
    scope: "identify email",
    env: { id: "DISCORD_CLIENT_ID", secret: "DISCORD_CLIENT_SECRET" },
  },
};

export function isOAuthProvider(value: string): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

export function providerLabel(provider: OAuthProvider) {
  return PROVIDERS[provider].label;
}

function credentials(provider: OAuthProvider) {
  const { env } = PROVIDERS[provider];
  const clientId = process.env[env.id]?.trim();
  const clientSecret = process.env[env.secret]?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export type ProviderStatus = { id: OAuthProvider; label: string; configured: boolean; missing: string[] };

/** Which sign-in providers are ready, and which environment variables the others still need. */
export function providerStatuses(): ProviderStatus[] {
  return OAUTH_PROVIDERS.map((id) => {
    const { env, label } = PROVIDERS[id];
    const missing = [env.id, env.secret].filter((k) => !process.env[k]?.trim());
    return { id, label, configured: missing.length === 0, missing };
  });
}

/** The callback URL to register with each provider. */
export function callbackUrl(provider: OAuthProvider) {
  return appUrl(`/api/auth/${provider}/callback`);
}

export function authorizeUrl(provider: OAuthProvider, state: string, codeChallenge: string) {
  const creds = credentials(provider);
  if (!creds) return null;
  const p = PROVIDERS[provider];
  const url = new URL(p.authorizeUrl);
  url.search = new URLSearchParams({
    client_id: creds.clientId,
    redirect_uri: callbackUrl(provider),
    response_type: "code",
    scope: p.scope,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    ...p.extraParams,
  }).toString();
  return url.toString();
}

/** The short-lived cookie that carries state, the PKCE verifier and where to go next across the redirect. */
export const FLOW_COOKIE = "bayin_oauth";
export const FLOW_COOKIE_PATH = "/api/auth";
export type OAuthFlow = { provider: OAuthProvider; state: string; verifier: string; next: string };

export function newFlow(provider: OAuthProvider, next: string): OAuthFlow & { challenge: string } {
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { provider, state, verifier, next, challenge };
}

export function readFlow(raw: string | undefined): OAuthFlow | null {
  if (!raw) return null;
  try {
    const f = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Partial<OAuthFlow>;
    if (typeof f.provider !== "string" || !isOAuthProvider(f.provider)) return null;
    if (typeof f.state !== "string" || typeof f.verifier !== "string" || typeof f.next !== "string") return null;
    return { provider: f.provider, state: f.state, verifier: f.verifier, next: f.next };
  } catch {
    return null;
  }
}

export function encodeFlow(f: OAuthFlow) {
  return Buffer.from(JSON.stringify({ provider: f.provider, state: f.state, verifier: f.verifier, next: f.next })).toString("base64url");
}

/** Constant-time string comparison, so the state check doesn't leak how much of it matched. */
export function sameSecret(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export type OAuthProfile = { id: string; email: string | null; emailVerified: boolean; name: string; handle: string };

/** Trades the one-time code for an access token, then reads who signed in. */
export async function fetchProfile(provider: OAuthProvider, code: string, codeVerifier: string): Promise<OAuthProfile> {
  const creds = credentials(provider);
  if (!creds) throw new Error(`${provider} sign-in is not configured`);
  const p = PROVIDERS[provider];

  const tokenRes = await fetch(p.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: callbackUrl(provider),
      code_verifier: codeVerifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!tokenRes.ok) throw new Error(`${provider} token exchange failed (${tokenRes.status})`);
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) throw new Error(`${provider} returned no access token`);

  const meRes = await fetch(p.userInfoUrl, {
    headers: { Authorization: `Bearer ${token.access_token}`, Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!meRes.ok) throw new Error(`${provider} profile request failed (${meRes.status})`);
  const me = (await meRes.json()) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  if (provider === "google") {
    const email = str(me.email).toLowerCase();
    return {
      id: str(me.sub),
      email: email || null,
      emailVerified: me.email_verified === true,
      name: str(me.name),
      handle: email.split("@")[0] ?? "",
    };
  }
  const email = str(me.email).toLowerCase();
  return {
    id: str(me.id),
    email: email || null,
    emailVerified: me.verified === true,
    name: str(me.global_name) || str(me.username),
    handle: str(me.username),
  };
}

/** A free username built from the person's name or handle: amina_yusuf, amina_yusuf2, … */
async function freeUsername(profile: OAuthProfile) {
  const base =
    [profile.handle, profile.name, "creator"]
      .map((s) => slugify(s).replace(/-/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, 20))
      .find((s) => s.length >= 3 && !isReservedUsername(s)) ?? "creator";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? base : `${base}${i + 1}`;
    if (!USERNAME_RE.test(candidate) || isReservedUsername(candidate)) continue;
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.username, candidate)).limit(1);
    if (!taken) return candidate;
  }
  return `${base.slice(0, 14)}_${Math.random().toString(36).slice(2, 8)}`;
}

export type OAuthResolution =
  | { ok: true; userId: string; onboarded: boolean; created: boolean }
  | { ok: false; error: "unverified" | "email_taken" };

/**
 * Finds the bayin user for a provider account, or creates one. An existing bayin
 * account with the same email is never taken over automatically: the person is
 * asked to sign in with their password instead.
 */
export async function resolveOAuthUser(provider: OAuthProvider, profile: OAuthProfile): Promise<OAuthResolution> {
  const [linked] = await db
    .select({ id: users.id, onboarded: users.onboarded })
    .from(oauthAccounts)
    .innerJoin(users, eq(users.id, oauthAccounts.userId))
    .where(and(eq(oauthAccounts.provider, provider), eq(oauthAccounts.providerAccountId, profile.id)))
    .limit(1);
  if (linked) return { ok: true, userId: linked.id, onboarded: linked.onboarded, created: false };

  if (!profile.email || !profile.emailVerified) return { ok: false, error: "unverified" };
  const [sameEmail] = await db.select({ id: users.id }).from(users).where(eq(users.email, profile.email)).limit(1);
  if (sameEmail) return { ok: false, error: "email_taken" };

  const username = await freeUsername(profile);
  const displayName = profile.name.length >= 2 ? profile.name.slice(0, 60) : username;
  const email = profile.email;
  const userId = await db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values({ email, username, displayName, passwordHash: null }).returning({ id: users.id });
    await tx.insert(oauthAccounts).values({ provider, providerAccountId: profile.id, userId: user!.id, email });
    return user!.id;
  });
  return { ok: true, userId, onboarded: false, created: true };
}

/** For settings: whether this person can sign in with a password at all. */
export async function hasPassword(userId: string) {
  const [u] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, userId)).limit(1);
  return !!u?.hash;
}
