import { Users } from "@/components/icons";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { FollowButton } from "@/components/shared/follow-button";
import { TabsNav } from "@/components/shared/tabs-nav";
import { UserAvatar } from "@/components/shared/user-avatar";
import { getViewer } from "@/lib/auth";
import { getFollowList, getProfile } from "@/lib/queries/users";

export async function FollowList({ username, direction }: { username: string; direction: "followers" | "following" }) {
  const viewer = await getViewer();
  const p = await getProfile(decodeURIComponent(username), viewer?.id ?? null);
  if (!p) notFound();
  const people = await getFollowList(p.id, direction, viewer?.id ?? null);
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Link href={`/u/${p.username}`} className="mb-4 flex w-fit items-center gap-3">
        <UserAvatar user={p} className="size-10" />
        <span>
          <span className="block font-semibold">{p.displayName}</span>
          <span className="block text-[13px] text-muted-foreground">@{p.username}</span>
        </span>
      </Link>
      <TabsNav
        active={direction}
        className="mb-4"
        tabs={[
          { value: "followers", label: `${p.followers} Followers`, href: `/u/${p.username}/followers` },
          { value: "following", label: `${p.following} Following`, href: `/u/${p.username}/following` },
        ]}
      />
      {people.length ? (
        <ul className="divide-y rounded-md border bg-card">
          {people.map((u) => (
            <li key={u.id} className="flex items-center gap-3 p-4">
              <Link href={`/u/${u.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                <UserAvatar user={u} className="size-11" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{u.displayName}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{u.headline || `@${u.username}`}</span>
                </span>
              </Link>
              {viewer && viewer.id !== u.id ? <FollowButton userId={u.id} following={u.isFollowing} /> : null}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Users}
          title={direction === "followers" ? "No followers yet" : "Not following anyone yet"}
          description={direction === "followers" ? "When people follow this profile, they'll show up here." : "People this profile follows will show up here."}
        />
      )}
    </div>
  );
}

export function FollowListSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-md bg-muted" />
      ))}
    </div>
  );
}
