import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/forms/auth-forms";
import { oauthErrorMessage } from "@/lib/oauth-messages";
import { providerStatuses } from "@/lib/oauth";
import { AuthCard, showUnconfiguredProviders } from "../auth-card";

export const metadata: Metadata = { title: "Join bayin" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <AuthCard title="Create your account" subtitle="Share your work and find your people.">
      <Suspense fallback={<AuthPanel mode="signup" providers={providerStatuses()} showUnconfigured={showUnconfiguredProviders} />}>
        <SignupPanel searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function SignupPanel({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { next, error, provider } = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  return (
    <AuthPanel
      mode="signup"
      providers={providerStatuses()}
      showUnconfigured={showUnconfiguredProviders}
      next={str(next)}
      error={oauthErrorMessage(str(error), str(provider))}
    />
  );
}
