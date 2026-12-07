import { CaretUp, Heart, Images, LayoutGrid, MessageSquare, MessagesSquare, Play, type Icon } from "@/components/icons";
import Link from "next/link";
import { ListingLogo } from "@/components/directory/listing-logo";
import { UpvoteButton } from "@/components/directory/upvote-button";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import type { GalleryCardData } from "@/lib/queries/gallery";
import type { MakingRowData } from "@/lib/queries/home";
import type { ListingCardData } from "@/lib/queries/listings";
import type { PostCardData } from "@/lib/queries/posts";
import { TimeAgo } from "@/components/shared/time-ago";
import { excerpt, formatCount } from "@/lib/utils";
import { Thumb } from "./thumb";

const ROW = "group relative -mx-3 rounded-md px-3 py-4 transition-colors hover:bg-muted/60";

function Byline({ user, date }: { user: { username: string; displayName: string }; date: Date }) {
  return (
    <>
      <Link href={`/u/${user.username}`} className="relative z-10 truncate hover:text-foreground hover:underline">
        {user.displayName}
      </Link>
      <span aria-hidden>·</span>
      <TimeAgo date={date} className="shrink-0" />
    </>
  );
}

/** Which section a mixed-in item comes from, linking there. */
function From({ icon: I, label, href, detail }: { icon: Icon; label: string; href: string; detail?: React.ReactNode }) {
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
      <I className="size-3.5 shrink-0" />
      <Link href={href} className="relative z-10 font-medium text-foreground hover:underline">
        {label}
      </Link>
      {detail ? (
        <>
          <span aria-hidden>·</span>
          <span className="truncate">{detail}</span>
        </>
      ) : null}
    </p>
  );
}

/** A Product Hunt-style row: thumbnail, name, tagline, details, then comments and the upvote box. */
export function MakingRow({ making: m }: { making: MakingRowData }) {
  return (
    <article className={`${ROW} flex items-center gap-4`}>
      <Link href={m.href} className="absolute inset-0 rounded-md" aria-label={m.title} />
      <Thumb media={m.image} label={m.title} className="size-14 sm:size-16" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-semibold">{m.title}</h3>
        <p className="line-clamp-1 text-[15px] text-muted-foreground">{m.tagline}</p>
        <p className="mt-1 flex min-w-0 items-center gap-1.5 overflow-hidden text-[13px] whitespace-nowrap text-muted-foreground">
          <span className="font-medium text-foreground">{m.label}</span>
          <span aria-hidden>·</span>
          <Link href={m.place.href} className="relative z-10 truncate hover:text-foreground hover:underline">
            {m.place.label}
          </Link>
          {m.tags.slice(0, 2).map((t) => (
            <span key={t} className="hidden sm:inline">
              #{t}
            </span>
          ))}
          <span aria-hidden className="hidden sm:inline">
            ·
          </span>
          <span className="hidden min-w-0 items-center gap-1.5 sm:flex">
            <Byline user={m.author} date={m.createdAt} />
          </span>
        </p>
      </div>
      <Link
        href={`${m.href}#comments`}
        className="relative z-10 hidden h-14 w-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border text-[13px] font-semibold text-muted-foreground tabular-nums transition-colors hover:border-foreground hover:text-foreground sm:flex"
        aria-label={`${m.comments} comments`}
      >
        <MessageSquare className="size-3.5" />
        {formatCount(m.comments)}
      </Link>
      <UpvoteButton kind={m.kind} id={m.id} upvoted={m.voted} count={m.votes} />
    </article>
  );
}

/** A forum conversation, mixed into the homepage now and then. */
export function ForumMix({ post: p }: { post: PostCardData }) {
  return (
    <article className={ROW}>
      <Link href={`/post/${p.id}`} className="absolute inset-0 rounded-md" aria-label={p.title} />
      <From icon={MessagesSquare} label="From the forum" href="/popular" detail={`c/${p.community.slug}`} />
      <h3 className="mt-1.5 text-[15px] font-semibold">{p.title}</h3>
      {p.body ? <p className="mt-0.5 line-clamp-2 text-[15px] text-muted-foreground">{excerpt(p.body, 220)}</p> : null}
      <p className="mt-2 flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
        <span className="flex items-center gap-0.5 font-medium text-foreground tabular-nums">
          <CaretUp className="size-3.5" />
          {formatCount(p.score)}
        </span>
        <span aria-hidden>·</span>
        <span className="shrink-0">
          {p.commentCount} {p.commentCount === 1 ? "reply" : "replies"}
        </span>
        <span aria-hidden>·</span>
        <Byline user={p.author} date={p.createdAt} />
      </p>
    </article>
  );
}

/** A gallery piece shown large, with its caption underneath. */
export function GalleryMix({ item: g }: { item: GalleryCardData }) {
  const m = g.media;
  // Wide pieces fill the frame; anything taller sits whole on its own colour, never cropped.
  const ratio = m.width / Math.max(m.height, 1);
  const wide = ratio >= 16 / 9;
  const fit = wide ? "size-full object-cover" : "size-full object-contain";
  return (
    <figure className="py-4">
      <From icon={Images} label="From the gallery" href="/gallery" />
      <Link
        href={`/gallery/${g.id}`}
        className="relative mt-2 block overflow-hidden rounded-md border"
        style={{ aspectRatio: String(wide ? Math.min(ratio, 2.4) : 16 / 9), backgroundColor: m.color ?? "var(--muted)" }}
        aria-label={g.title}
      >
        {m.type === "video" ? (
          <>
            <video src={m.url} poster={m.thumbUrl} muted playsInline preload="metadata" className={fit} />
            <span className="absolute top-3 left-3 grid size-8 place-items-center rounded-md bg-background/90 text-foreground">
              <Play className="size-3" />
            </span>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.url} alt={g.title} loading="lazy" className={fit} />
        )}
      </Link>
      <figcaption className="mt-2.5 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Link href={`/gallery/${g.id}`} className="block truncate text-[15px] font-semibold hover:underline">
            {g.title}
          </Link>
          <p className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
            <Byline user={g.author} date={g.createdAt} />
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-3 pt-0.5 text-[13px] text-muted-foreground tabular-nums">
          <span className="flex items-center gap-1" title="Likes">
            <Heart className="size-3.5" /> {formatCount(g.likeCount)}
          </span>
          <span className="flex items-center gap-1" title="Comments">
            <MessageSquare className="size-3.5" /> {formatCount(g.commentCount)}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/** A directory listing, mixed in with its upvote box. */
export function DirectoryMix({ listing: l }: { listing: ListingCardData }) {
  const meta = LISTING_CATEGORY_META[l.category];
  return (
    <article className={ROW}>
      <Link href={`/directory/${l.slug}`} className="absolute inset-0 rounded-md" aria-label={l.name} />
      <From icon={LayoutGrid} label="From the directory" href="/directory" detail={meta.label} />
      <div className="mt-2 flex items-center gap-4">
        <ListingLogo listing={l} className="size-14 sm:size-16" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold">{l.name}</h3>
          <p className="line-clamp-2 text-[15px] text-muted-foreground">{l.tagline}</p>
        </div>
        <UpvoteButton kind="listing" id={l.id} upvoted={l.upvoted} count={l.upvoteCount} />
      </div>
    </article>
  );
}

export function HomeDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 pt-8 pb-1 text-[13px] font-medium text-muted-foreground" role="separator">
      <span className="shrink-0">{label}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
