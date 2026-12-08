import { BuildingOutline, CommentsOutline, FolderOutline, ImagesOutline, Search } from "@/components/icons";
import Link from "next/link";
import { FollowButton } from "@/components/shared/follow-button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { suggestCreators } from "@/lib/queries/users";
import { getTrending, getTrendingTags, type TrendingItem } from "@/lib/queries/trending";
import { formatCount } from "@/lib/utils";
import { getNavState } from "./nav-state";

const KIND: Record<TrendingItem["kind"], string> = { project: "Project", gallery: "Gallery", post: "Post", listing: "Directory" };

function KindIcon({ kind }: { kind: TrendingItem["kind"] }) {
  const I = { project: FolderOutline, gallery: ImagesOutline, post: CommentsOutline, listing: BuildingOutline }[kind];
  return <I className="size-4 text-charcoal" />;
}

/** Threads' "filter" glyph: three lines, each shorter than the last. */
function FilterGlyph() {
  return (
    <svg viewBox="0 0 18 14" className="h-3.5 w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <path d="M1 1.5h16M3.5 7h11M6 12.5h6" />
    </svg>
  );
}

function SearchPill() {
  return (
    <form action="/search" role="search" className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-[14px] size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        name="q"
        placeholder="Search"
        aria-label="Search bayin"
        className="h-10 w-full rounded-full bg-muted pr-12 pl-[38px] text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
      />
      <span className="pointer-events-none absolute top-1/2 right-[18px] -translate-y-1/2 text-muted-foreground">
        <FilterGlyph />
      </span>
    </form>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="px-3 text-[17px] leading-6 font-bold tracking-[-0.01em]">{children}</h2>;
}

function LoginCard() {
  return (
    <section className="card-surface mx-1 px-6 pt-7 pb-5 text-center">
      <h2 className="text-[19px] leading-tight font-bold tracking-[-0.01em]">Log in or sign up for bayin</h2>
      <p className="mt-2 text-[15px] leading-snug text-muted-foreground">See what Muslim makers are sharing, and join the conversation.</p>
      <Link href="/signup" className="mt-5 flex h-[60px] items-center justify-center rounded-2xl bg-inset text-[15px] font-semibold transition-opacity hover:opacity-80">
        Create an account
      </Link>
      <Link href="/login" className="mt-3.5 inline-block text-[15px] text-muted-foreground transition-colors hover:text-foreground">
        Log in instead
      </Link>
    </section>
  );
}

/**
 * The right-hand column, as Threads lays it out: a search pill, then plain lists straight on the
 * page — the four most upvoted things, people to follow, and tags worth a look.
 */
export async function RightRail() {
  const { viewer } = await getNavState();
  const [trending, people, tags] = await Promise.all([getTrending(4), suggestCreators(viewer?.id ?? null, { limit: 4 }), getTrendingTags(8)]);

  return (
    <div className="grid gap-[18px]">
      <SearchPill />
      {!viewer ? <LoginCard /> : null}

      <section>
        <Heading>Trending</Heading>
        <ol className="mt-[22px] grid gap-6 px-3">
          {trending.map((t) => (
            <li key={`${t.kind}-${t.id}`}>
              <Link href={t.href} className="group flex gap-3">
                <span
                  className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-[10px] border bg-muted"
                  style={t.color ? { backgroundColor: t.color } : undefined}
                  aria-hidden
                >
                  {t.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.image} alt="" loading="lazy" className="size-full object-cover" />
                  ) : (
                    <KindIcon kind={t.kind} />
                  )}
                </span>
                <span className="min-w-0 flex-1 text-[15px] leading-[21px]">
                  <span className="block truncate font-semibold group-hover:underline">{t.title}</span>
                  <span className="block truncate text-muted-foreground">
                    {KIND[t.kind]} · {t.byline}
                  </span>
                  <span className="mt-1.5 block text-muted-foreground tabular-nums">{formatCount(t.votes)} upvotes</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {people.length ? (
        <section>
          <Heading>Follow suggestions</Heading>
          <ul className="mt-[22px] grid gap-8 px-3">
            {people.map((p) => (
              <li key={p.id} className="flex gap-3">
                <Link href={`/u/${p.username}`} className="shrink-0" aria-label={p.displayName}>
                  <UserAvatar user={p} className="size-9" />
                </Link>
                <div className="min-w-0 flex-1 text-[15px] leading-[21px]">
                  <div className="flex items-start gap-2">
                    <Link href={`/u/${p.username}`} className="min-w-0 flex-1">
                      <span className="block truncate font-semibold hover:underline">{p.username}</span>
                      <span className="block truncate text-muted-foreground">{p.displayName}</span>
                    </Link>
                    <FollowButton
                      userId={p.id}
                      following={false}
                      className="h-8 min-w-0 shrink-0 rounded-[10px] border border-input bg-transparent px-4 text-[15px] font-semibold text-foreground shadow-none hover:bg-accent [&_svg]:hidden"
                    />
                  </div>
                  {p.headline ? <p className="mt-2 line-clamp-3">{p.headline}</p> : null}
                  <p className="mt-2.5 text-muted-foreground tabular-nums">
                    {formatCount(p.followers)} {p.followers === 1 ? "follower" : "followers"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tags.length ? (
        <section>
          <Heading>Hashtags worth checking out</Heading>
          <div className="mt-4 flex flex-wrap gap-2 px-3">
            {tags.map((t) => (
              <Link
                key={t.tag}
                href={`/search?q=${encodeURIComponent(`#${t.tag}`)}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-muted px-3 text-[15px] transition-opacity hover:opacity-75"
              >
                #{t.tag}
                <span className="text-[13px] text-muted-foreground tabular-nums">{t.count}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="flex flex-wrap gap-x-3 gap-y-1 px-3 text-[12px] text-muted-foreground">
        <span>© {new Date().getFullYear()} bayin</span>
        <Link href="/communities" className="hover:underline">
          Communities
        </Link>
        <Link href="/directory" className="hover:underline">
          Directory
        </Link>
        <Link href="/opportunities" className="hover:underline">
          Opportunities
        </Link>
      </footer>
    </div>
  );
}

export function RightRailSkeleton() {
  return (
    <div className="grid gap-[22px]">
      <div className="h-10 animate-pulse rounded-full bg-muted" />
      <div className="mx-3 h-80 animate-pulse rounded-2xl bg-muted/60" />
    </div>
  );
}
