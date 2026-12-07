import Link from "next/link";
import { JoinButton } from "@/components/shared/join-button";
import type { CommunityCardData } from "@/lib/queries/communities";
import { formatCount } from "@/lib/utils";
import { CommunityIcon } from "./community-icon";

export function CommunityCard({ community: c }: { community: CommunityCardData }) {
  return (
    <article className="group relative overflow-hidden rounded-md border transition-colors hover:bg-muted/50">
      {/* Sits above the banner and text so the whole card is one target; the Join button is lifted above it. */}
      <Link href={`/c/${c.slug}`} className="absolute inset-0 z-[1] rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none" aria-label={c.name} />
      <div className="relative h-20 overflow-hidden" style={{ backgroundColor: c.color }}>
        {c.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.bannerUrl} alt="" className="size-full object-cover" loading="lazy" />
        ) : null}
      </div>
      <div className="relative p-4 pt-0">
        <div className="-mt-6 flex items-end justify-between">
          <CommunityIcon community={c} className="size-14 border-4 border-background text-base" />
          <div className="relative z-10">
            <JoinButton communityId={c.id} joined={c.joined} />
          </div>
        </div>
        <h3 className="mt-2 text-[17px] font-bold">{c.name}</h3>
        <p className="text-sm text-muted-foreground">
          c/{c.slug} · {formatCount(c.memberCount)} {c.memberCount === 1 ? "member" : "members"} · {formatCount(c.postCount)} posts
        </p>
        <p className="mt-2 line-clamp-2 text-[15px] text-muted-foreground">{c.description}</p>
      </div>
    </article>
  );
}
