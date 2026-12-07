import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { authorizeUrl, encodeFlow, FLOW_COOKIE, FLOW_COOKIE_PATH, isOAuthProvider, newFlow } from "@/lib/oauth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { safeRedirectPath } from "@/lib/validation";

/** "Continue with Google / Discord": remembers state + PKCE in a short-lived cookie, then hands off to the provider. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/auth/[provider]">) {
  const { provider } = await ctx.params;
  if (!isOAuthProvider(provider)) redirect("/login");
  const next = safeRedirectPath(req.nextUrl.searchParams.get("next"));
  const back = req.nextUrl.searchParams.get("from") === "signup" ? "/signup" : "/login";

  const limited = await rateLimit(`oauth:ip:${await clientIp()}`, 30, 15 * 60);
  if (!limited.ok) redirect(`${back}?error=oauth_rate_limited`);

  const flow = newFlow(provider, next);
  const url = authorizeUrl(provider, flow.state, flow.challenge);
  if (!url) redirect(`${back}?error=oauth_not_configured&provider=${provider}`);

  (await cookies()).set(FLOW_COOKIE, encodeFlow(flow), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: FLOW_COOKIE_PATH,
    maxAge: 10 * 60,
  });
  redirect(url);
}
