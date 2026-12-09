import { ArrowRight, MessageCircle, Upvote } from "@/components/icons";
import Link from "next/link";
import { CommunityIcon } from "@/components/communities/community-icon";
import { FollowButton } from "@/components/shared/follow-button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { getViewer } from "@/lib/auth";
import { getFeed } from "@/lib/queries/posts";
import { getTrendingTags } from "@/lib/queries/trending";
import { suggestCreators } from "@/lib/queries/users";
import { formatCount } from "@/lib/utils";

const FORUM_TYPES = ["discussion", "question", "idea", "resource"] as const;

/** A sidebar card as Peerlist draws one: a hairline box, its title with an outlined "See all" beside it, then rows. */
function Card({ title, more, children }: { title: string; more?: { href: string; label?: string }; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border bg-background">
      <div className="flex h-12 items-center justify-between gap-3 border-b px-4">
        <h2 className="text-[14px] font-semibold text-foreground">{title}</h2>
        {more ? (
          <Link href={more.href} className="inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[12px] font-medium text-foreground shadow-xs transition-colors hover:bg-hover">
            {more.label ?? "See all"} <ArrowRight className="size-3.5" />
          </Link>
        ) : null}
      </div>
      <div className="p-1.5">{children}</div>
    </section>
  );
}

function NewHere() {
  return (
    <section className="rounded-xl border bg-[radial-gradient(120%_100%_at_100%_0%,var(--gold-soft),transparent_60%)] p-4">
      <h2 className="text-[20px] leading-7 font-semibold tracking-[-0.025em] text-foreground">Show what you build.</h2>
      <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">Join the makers on muslimbuilt to post, upvote, save work and follow the people you rate.</p>
      <div className="mt-4 flex gap-2">
        <Link href="/signup" className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-foreground px-3 text-[13px] font-semibold text-background transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]">
          Sign up
        </Link>
        <Link href="/login" className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border bg-background px-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-hover">
          Log in
        </Link>
      </div>
    </section>
  );
}

/**
 * The right-hand column, filled the way Peerlist fills its own: hairline cards for the busiest
 * forum threads, trending tags and makers to follow, then the small print.
 */
export async function RightRail() {
  // Only the viewer is needed here, not the unread count, so this starts as soon as we know who it is.
  const viewer = await getViewer();
  const viewerId = viewer?.id ?? null;
  const [threads, people, tags] = await Promise.all([
    getFeed({ feed: "popular", viewerId, types: FORUM_TYPES, limit: 4 }),
    suggestCreators(viewerId, { limit: 3 }),
    getTrendingTags(6),
  ]);

  return (
    <div className="grid gap-4">
      {!viewer ? <NewHere /> : null}

      {threads.posts.length ? (
        <Card title="Trending in the forums" more={{ href: "/popular" }}>
          <ol className="grid">
            {threads.posts.map((p) => (
              <li key={p.id}>
                <Link href={`/post/${p.id}`} className="group flex gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-hover">
                  <CommunityIcon community={p.community} className="mt-0.5 size-7 text-[10px]" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[13px] leading-[18px] font-medium text-foreground">{p.title}</span>
                    <span className="mt-1 flex items-center gap-3 text-[11px] leading-4 text-muted-foreground">
                      <span className="truncate">c/{p.community.slug}</span>
                      <span className="flex items-center gap-1 font-mono">
                        <Upvote className="size-3" /> {formatCount(Math.max(0, p.score))}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <MessageCircle className="size-3" /> {formatCount(p.commentCount)}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      {people.length ? (
        <Card title="Makers to follow" more={{ href: "/discover" }}>
          <ul className="grid">
            {people.map((p) => (
              <li key={p.id} className="relative flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-hover">
                <UserAvatar user={p} className="size-9" />
                <Link href={`/u/${p.username}`} className="min-w-0 flex-1 leading-4 after:absolute after:inset-0">
                  <span className="block truncate text-[13px] font-semibold text-foreground">{p.displayName}</span>
                  <span className="block truncate text-[12px] text-muted-foreground">@{p.username}</span>
                </Link>
                <FollowButton userId={p.id} following={false} tone="dark" className="relative z-10 h-7 min-w-0 rounded-md px-2.5 text-[12px] [&_svg]:size-3" />
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tags.length ? (
        <Card title="Trending tags" more={{ href: "/search", label: "Explore" }}>
          <div className="flex flex-wrap gap-1.5 p-2">
            {tags.map((t) => (
              <Link
                key={t.tag}
                href={`/search?q=${encodeURIComponent(`#${t.tag}`)}`}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                #{t.tag}
                <span className="font-mono text-[11px] text-faint">{formatCount(t.count)}</span>
              </Link>
            ))}
          </div>
        </Card>
      ) : null}

      <footer className="flex flex-wrap gap-x-3 gap-y-1.5 px-1 text-[12px] leading-4 text-muted-foreground">
        {[
          ["/", "Directory"],
          ["/gallery", "Gallery"],
          ["/popular", "Forums"],
          ["/communities", "Communities"],
          ["/opportunities", "Opportunities"],
          ["/collaborations", "Collaborations"],
          ["/privacy", "Privacy"],
          ["/terms", "Terms"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="hover:text-foreground">
            {label}
          </Link>
        ))}
        <span>© muslimbuilt</span>
      </footer>
    </div>
  );
}

export function RightRailSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden>
      {[0, 1].map((i) => (
        <div key={i} className="rounded-xl border">
          <div className="h-12 border-b px-4 pt-4">
            <div className="h-3.5 w-36 animate-pulse rounded bg-secondary" />
          </div>
          <div className="grid gap-3 p-4">
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-9 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
