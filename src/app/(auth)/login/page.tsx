import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/forms/auth-forms";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard title="Welcome back" subtitle="Log in to muslimbuilt.">
      <Suspense fallback={<AuthPanel mode="login" />}>
        <LoginPanel searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginPanel({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <AuthPanel mode="login" next={typeof next === "string" ? next : undefined} />;
}
