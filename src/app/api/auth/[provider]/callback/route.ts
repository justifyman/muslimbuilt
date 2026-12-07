import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createSession } from "@/lib/auth";
import { fetchProfile, FLOW_COOKIE, FLOW_COOKIE_PATH, isOAuthProvider, readFlow, resolveOAuthUser, sameSecret } from "@/lib/oauth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Where the provider sends people back: checks state, trades the code, then signs them in or creates their account. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/auth/[provider]/callback">) {
  const { provider } = await ctx.params;
  if (!isOAuthProvider(provider)) redirect("/login");
  const params = req.nextUrl.searchParams;

  const jar = await cookies();
  const flow = readFlow(jar.get(FLOW_COOKIE)?.value);
  jar.delete({ name: FLOW_COOKIE, path: FLOW_COOKIE_PATH });

  const fail = (code: string) => `/login?error=${code}&provider=${provider}`;

  // The person pressed "Cancel" on the provider's screen.
  if (params.get("error")) redirect(fail("oauth_cancelled"));

  const code = params.get("code");
  const state = params.get("state");
  if (!flow || flow.provider !== provider || !code || !state || !sameSecret(state, flow.state)) {
    redirect(fail("oauth_state"));
  }

  const limited = await rateLimit(`oauth-callback:ip:${await clientIp()}`, 30, 15 * 60);
  if (!limited.ok) redirect(fail("oauth_rate_limited"));

  let target: string;
  try {
    const profile = await fetchProfile(provider, code, flow.verifier);
    if (!profile.id) throw new Error(`${provider} profile had no account id`);
    const result = await resolveOAuthUser(provider, profile);
    if (!result.ok) {
      target = fail(result.error === "email_taken" ? "oauth_email_taken" : "oauth_unverified");
    } else {
      await createSession(result.userId);
      target = result.onboarded ? flow.next : flow.next === "/" ? "/onboarding" : `/onboarding?next=${encodeURIComponent(flow.next)}`;
    }
  } catch (err) {
    console.error(`[oauth] ${provider} sign-in failed:`, err instanceof Error ? err.message : "unknown error");
    target = fail("oauth_failed");
  }
  revalidatePath("/", "layout");
  redirect(target);
}
