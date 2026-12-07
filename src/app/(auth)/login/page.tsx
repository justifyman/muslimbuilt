import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/forms/auth-forms";
import { oauthErrorMessage } from "@/lib/oauth-messages";
import { providerStatuses } from "@/lib/oauth";
import { AuthCard, showUnconfiguredProviders } from "../auth-card";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard title="Log in" subtitle="Nice to see you again!">
      <Suspense fallback={<AuthPanel mode="login" providers={providerStatuses()} showUnconfigured={showUnconfiguredProviders} />}>
        <LoginPanel searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginPanel({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next, error, provider } = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  return (
    <AuthPanel
      mode="login"
      providers={providerStatuses()}
      showUnconfigured={showUnconfiguredProviders}
      next={str(next)}
      error={oauthErrorMessage(str(error), str(provider))}
    />
  );
}
