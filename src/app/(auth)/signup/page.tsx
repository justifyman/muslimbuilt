import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/forms/auth-forms";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Join muslimbuilt" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <AuthCard title="Join muslimbuilt" subtitle="Show your work and find your people.">
      <Suspense fallback={<AuthPanel mode="signup" />}>
        <SignupPanel searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function SignupPanel({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { next } = await searchParams;
  return <AuthPanel mode="signup" next={typeof next === "string" ? next : undefined} />;
}
