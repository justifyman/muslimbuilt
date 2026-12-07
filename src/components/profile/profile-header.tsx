import { CalendarDays, MapPin, Settings } from "@/components/icons";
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
    <section>
      <div className="relative h-40 overflow-hidden rounded-md bg-muted sm:h-52">
        {p.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverUrl} alt="" className="size-full object-cover" />
        ) : null}
      </div>
      <div className="px-1 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <UserAvatar user={p} className="relative z-10 -mt-14 size-28 border-4 border-background text-3xl sm:-mt-16 sm:size-32" />
          <div className="flex items-center gap-2 pt-3">
            <ShareButton path={`/u/${p.username}`} title={p.displayName} variant="outline" showLabel={false} size="icon" />
            {isSelf ? (
              <Button asChild variant="outline">
                <Link href="/settings/profile">
                  <Settings /> Edit profile
                </Link>
              </Button>
            ) : viewerId ? (
              <FollowButton userId={p.id} following={p.isFollowing} size="default" className="min-w-28" />
            ) : (
              <Button asChild>
                <Link href={`/login?next=/u/${p.username}`}>Follow</Link>
              </Button>
            )}
          </div>
        </div>
        <div className="mt-3 min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{p.displayName}</h1>
          <p className="flex items-center gap-2 text-[15px] text-muted-foreground">
            @{p.username}
            {p.followsViewer && !isSelf ? <span className="rounded-md bg-muted px-1.5 py-0.5 text-[13px] font-medium">Follows you</span> : null}
          </p>
          {p.headline ? <p className="mt-3 text-[15px] font-semibold">{p.headline}</p> : null}
          {p.bio ? <p className="mt-2 max-w-2xl text-[15px] leading-relaxed whitespace-pre-line">{p.bio}</p> : null}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted-foreground">
            {p.location ? (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {p.location}
              </span>
            ) : null}
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" /> Joined {formatDate(p.createdAt, { month: "long", year: "numeric" })}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-5 text-[15px]">
            <Link href={`/u/${p.username}/following`} className="hover:underline">
              <span className="font-bold tabular-nums">{formatCount(p.following)}</span> <span className="text-muted-foreground">Following</span>
            </Link>
            <Link href={`/u/${p.username}/followers`} className="hover:underline">
              <span className="font-bold tabular-nums">{formatCount(p.followers)}</span> <span className="text-muted-foreground">Followers</span>
            </Link>
          </div>
          <SocialLinks website={p.website} links={p.links} className="mt-4" />
        </div>
        {p.skills.length || p.interests.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {p.skills.length ? (
              <div>
                <p className="mb-2 text-[15px] font-bold">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {p.skills.map((s) => (
                    <Link key={s} href={`/search?q=${encodeURIComponent(s)}&type=people`} className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted">
                      {s}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
            {p.interests.length ? (
              <div>
                <p className="mb-2 text-[15px] font-bold">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {p.interests.map((s) => (
                    <span key={s} className="rounded-md bg-muted px-3 py-1.5 text-sm font-medium">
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
