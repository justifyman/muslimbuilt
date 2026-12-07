import type { Metadata } from "next";
import { Suspense } from "react";
import { FollowList, FollowListSkeleton } from "@/components/profile/follow-list";

export const metadata: Metadata = { title: "Followers" };

export default function FollowersPage({ params }: PageProps<"/u/[username]/followers">) {
  return (
    <Suspense fallback={<FollowListSkeleton />}>
      <List params={params} />
    </Suspense>
  );
}

async function List({ params }: { params: PageProps<"/u/[username]/followers">["params"] }) {
  const { username } = await params;
  return <FollowList username={username} direction="followers" />;
}
