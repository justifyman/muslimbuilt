import Link from "next/link";
import { FollowButton } from "@/components/shared/follow-button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import type { CreatorCardData } from "@/lib/queries/users";
import { formatCount } from "@/lib/utils";

/** A person to follow, with a strip of their recent work. */
export function CreatorCard({ creator: c, signedIn }: { creator: CreatorCardData; signedIn: boolean }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-md border bg-card">
      <Link href={`/u/${c.username}`} className="grid h-24 grid-cols-3 gap-0.5 bg-muted" tabIndex={-1} aria-hidden>
        {[0, 1, 2].map((i) => {
          const w = c.recentWork[i];
          return w ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={w.thumb} alt="" loading="lazy" className="size-full object-cover" style={{ backgroundColor: w.color ?? undefined }} />
          ) : (
            <span key={i} className="bg-muted" />
          );
        })}
      </Link>
      <div className="flex flex-1 flex-col items-center px-4 pb-4 text-center">
        <Link href={`/u/${c.username}`} className="-mt-7">
          <UserAvatar user={c} className="size-14 border-4 border-card" />
        </Link>
        <Link href={`/u/${c.username}`} className="mt-1.5 font-medium hover:underline">
          {c.displayName}
        </Link>
        <p className="line-clamp-1 text-[12px] text-muted-foreground">{c.headline || `@${c.username}`}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatCount(c.followers)} followers{c.location ? ` · ${c.location}` : ""}
        </p>
        <div className="mt-auto w-full pt-3">
          {signedIn ? (
            <FollowButton userId={c.id} following={false} className="w-full" />
          ) : (
            <Button asChild size="sm" variant="outline" className="w-full rounded-md">
              <Link href={`/u/${c.username}`}>View profile</Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
