import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { Skeleton } from "@/components/ui/skeleton";
import { requireViewer } from "@/lib/auth";
import { listCommunities } from "@/lib/queries/communities";
import { getOwnProfile, suggestCreators } from "@/lib/queries/users";
import { safeRedirectPath } from "@/lib/validation";

export const metadata: Metadata = { title: "Welcome" };

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <Suspense fallback={<Skeleton className="h-[32rem] rounded-md" />}>
      <Flow searchParams={searchParams} />
    </Suspense>
  );
}

async function Flow({ searchParams }: { searchParams: PageProps<"/onboarding">["searchParams"] }) {
  const viewer = await requireViewer("/onboarding");
  const next = safeRedirectPath((await searchParams).next);
  const [me, communities, creators] = await Promise.all([
    getOwnProfile(viewer.id),
    listCommunities({ viewerId: viewer.id, sort: "popular", limit: 30 }),
    suggestCreators(viewer.id, { limit: 16 }),
  ]);
  if (!me) return null;
  return (
    <OnboardingFlow
      initial={{
        displayName: me.displayName,
        headline: me.headline,
        bio: me.bio,
        location: me.location ?? "",
        avatarUrl: me.avatarUrl,
        interests: me.interests,
        skills: me.skills,
      }}
      communities={communities}
      creators={creators}
      next={next}
    />
  );
}
