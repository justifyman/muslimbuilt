/** What to tell people when the Google / Discord routes send them back with ?error=. */
const OAUTH_ERRORS: Record<string, (p: string) => string> = {
  oauth_not_configured: (p) => `${p} sign-in isn't set up on this site yet. Use your email instead.`,
  oauth_cancelled: (p) => `Signing in with ${p} was cancelled.`,
  oauth_state: () => "That sign-in attempt expired or was started in another browser. Please try again.",
  oauth_email_taken: (p) =>
    `There's already a bayin account with your ${p} email. Log in with your email and password instead.`,
  oauth_unverified: (p) => `Your ${p} account doesn't have a verified email address. Verify it with ${p} first, or sign up with email.`,
  oauth_rate_limited: () => "Too many sign-in attempts. Please wait a few minutes and try again.",
  oauth_failed: (p) => `Something went wrong signing in with ${p}. Please try again.`,
};

export function oauthErrorMessage(code: string | undefined, provider: string | undefined) {
  if (!code || !OAUTH_ERRORS[code]) return null;
  const label = provider === "google" ? "Google" : provider === "discord" ? "Discord" : "That provider";
  return OAUTH_ERRORS[code](label);
}
