import type { Metadata } from "next";
import { Suspense } from "react";
import { FollowList, FollowListSkeleton } from "@/components/profile/follow-list";

export const metadata: Metadata = { title: "Following" };

export default function FollowingPage({ params }: PageProps<"/u/[username]/following">) {
  return (
    <Suspense fallback={<FollowListSkeleton />}>
      <List params={params} />
    </Suspense>
  );
}

async function List({ params }: { params: PageProps<"/u/[username]/following">["params"] }) {
  const { username } = await params;
  return <FollowList username={username} direction="following" />;
}
