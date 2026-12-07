"use client";

import { PenSquare, Settings } from "@/components/icons";
import Link from "next/link";
import { useState } from "react";
import { JoinButton } from "@/components/shared/join-button";
import { Button } from "@/components/ui/button";
import { formatCount } from "@/lib/utils";
import { CommunityIcon } from "./community-icon";

export function CommunityHeader({
  community,
  isModerator,
}: {
  community: {
    id: string;
    slug: string;
    name: string;
    description: string;
    iconUrl: string | null;
    bannerUrl: string | null;
    color: string;
    memberCount: number;
    postCount: number;
    joined: boolean;
  };
  isModerator: boolean;
}) {
  const [members, setMembers] = useState(community.memberCount);
  return (
    <div>
      <div className="relative h-28 overflow-hidden rounded-md sm:h-40" style={{ backgroundColor: community.color }}>
        {community.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={community.bannerUrl} alt="" className="size-full object-cover" />
        ) : null}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3 px-1 sm:px-4">
        <div className="flex min-w-0 items-end gap-3">
          <CommunityIcon community={community} className="-mt-10 size-20 shrink-0 border-4 border-background text-xl sm:size-24" />
          <div className="min-w-0 pt-2 pb-1">
            <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{community.name}</h1>
            <p className="text-[15px] text-muted-foreground">
              c/{community.slug} · {formatCount(members)} {members === 1 ? "member" : "members"} · {formatCount(community.postCount)} posts
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 pb-1">
          {isModerator ? (
            <Button asChild variant="outline">
              <Link href={`/c/${community.slug}/settings`}>
                <Settings /> Mod tools
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="outline">
            <Link href={`/submit?c=${community.slug}`}>
              <PenSquare /> Post
            </Link>
          </Button>
          <JoinButton communityId={community.id} joined={community.joined} size="default" onChange={(_, count) => setMembers(count)} />
        </div>
      </div>
      <p className="mt-3 max-w-2xl px-1 text-[15px] text-muted-foreground sm:px-4">{community.description}</p>
    </div>
  );
}
