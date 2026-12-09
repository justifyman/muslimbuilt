import { CalendarDays, MapPin } from "@/components/icons";
import Link from "next/link";
import { FollowButton } from "@/components/shared/follow-button";
import { ShareButton } from "@/components/shared/share-button";
import { SocialLinks } from "@/components/shared/social-links";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import type { getProfile } from "@/lib/queries/users";
import { formatCount, formatDate } from "@/lib/utils";

type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

export function ProfileHeader({ profile: p, viewerId }: { profile: Profile; viewerId: string | null }) {
  const isSelf = viewerId === p.id;
  return (
    <section className="-mx-4">
      {/* The cover runs edge to edge across the column, 3:1. */}
      <div className="aspect-[3/1] overflow-hidden bg-secondary">
        {p.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverUrl} alt="" className="size-full object-cover" />
        ) : null}
      </div>
      <div className="px-4 pt-3">
        <div className="flex items-start justify-between gap-4">
          <UserAvatar
            user={p}
            className="relative z-10 -mt-12 size-20 border-4 border-background text-2xl sm:-mt-[82px] sm:size-[134px] sm:text-4xl"
          />
          <div className="flex items-center gap-2">
            <ShareButton path={`/u/${p.username}`} title={p.displayName} variant="outline" showLabel={false} size="icon" />
            {isSelf ? (
              <Button asChild variant="outline">
                <Link href="/settings/profile">Edit profile</Link>
              </Button>
            ) : viewerId ? (
              <FollowButton userId={p.id} following={p.isFollowing} size="default" />
            ) : (
              <Button asChild>
                <Link href={`/login?next=/u/${p.username}`}>Follow</Link>
              </Button>
            )}
          </div>
        </div>
        <div className="mt-1 min-w-0">
          <h1 className="text-[20px] leading-6 font-semibold tracking-[-0.01em]">{p.displayName}</h1>
          <p className="flex items-center gap-1.5 text-[14px] leading-5 text-muted-foreground">
            @{p.username}
            {p.followsViewer && !isSelf ? <span className="rounded-[4px] bg-secondary px-1 py-0.5 text-[11px] leading-3">Follows you</span> : null}
          </p>
          {p.headline || p.bio ? (
            <div className="mt-3 text-[14px] leading-5">
              {p.headline ? <p>{p.headline}</p> : null}
              {p.bio ? <p className="whitespace-pre-line">{p.bio}</p> : null}
            </div>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] leading-5 text-muted-foreground">
            {p.location ? (
              <span className="flex items-center gap-1">
                <MapPin className="size-[18px]" /> {p.location}
              </span>
            ) : null}
            <span className="flex items-center gap-1">
              <CalendarDays className="size-[18px]" /> Joined {formatDate(p.createdAt, { month: "long", year: "numeric" })}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-5 text-[14px] leading-4">
            <Link href={`/u/${p.username}/following`} className="hover:underline">
              <span className="font-semibold text-foreground tabular-nums">{formatCount(p.following)}</span> <span className="text-muted-foreground">Following</span>
            </Link>
            <Link href={`/u/${p.username}/followers`} className="hover:underline">
              <span className="font-semibold text-foreground tabular-nums">{formatCount(p.followers)}</span> <span className="text-muted-foreground">Followers</span>
            </Link>
          </div>
          <SocialLinks website={p.website} links={p.links} className="mt-3" />
        </div>
        {p.skills.length || p.interests.length ? (
          <div className="mt-4 grid gap-4 pb-1 sm:grid-cols-2">
            {p.skills.length ? (
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.06em] text-faint uppercase">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.skills.map((s) => (
                    <Link key={s} href={`/search?q=${encodeURIComponent(s)}&type=people`} className="inline-flex h-7 items-center rounded-md border bg-background px-2.5 text-[13px] font-medium text-content shadow-xs transition-colors hover:border-brand/40 hover:text-brand">
                      {s}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
            {p.interests.length ? (
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.06em] text-faint uppercase">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.interests.map((s) => (
                    <span key={s} className="inline-flex h-7 items-center rounded-md bg-secondary px-2.5 text-[13px] text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
