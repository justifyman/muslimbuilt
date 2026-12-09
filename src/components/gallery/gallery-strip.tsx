import { Play, Upvote } from "@/components/icons";
import Link from "next/link";
import { GALLERY_CATEGORY_LABELS } from "@/lib/constants";
import type { GalleryCardData } from "@/lib/queries/gallery";
import { formatCount } from "@/lib/utils";

/**
 * Gallery work dealt into the directory list: a row of pictures, each with its title and who made
 * it underneath, with no card around them.
 */
export function GalleryStrip({ items }: { items: GalleryCardData[] }) {
  if (!items.length) return null;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-4 py-4 sm:grid-cols-3">
      {items.map((g, i) => (
        <Link
          key={g.id}
          href={`/gallery/${g.id}`}
          className={`group min-w-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring ${i === 2 ? "max-sm:hidden" : ""}`}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary" style={g.media.color ? { backgroundColor: g.media.color } : undefined}>
            {g.media.type === "video" && !g.media.thumbUrl ? (
              <video src={g.media.url} muted playsInline preload="metadata" className="size-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={g.media.thumbUrl ?? g.media.url}
                alt={g.title}
                loading="lazy"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            )}
            {g.media.type === "video" ? (
              <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-black/60 text-white">
                <Play className="size-3.5" />
              </span>
            ) : null}
          </div>
          <div className="mt-3 truncate text-[16px] leading-6 font-semibold text-foreground transition-colors group-hover:text-brand">{g.title}</div>
          <p className="flex min-w-0 items-center gap-1.5 text-[14px] leading-5 text-muted-foreground">
            <span className="truncate">
              {g.author.displayName} · {GALLERY_CATEGORY_LABELS[g.category]}
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-1 tabular-nums">
              <Upvote className="size-3" /> {formatCount(g.likeCount)}
            </span>
          </p>
        </Link>
      ))}
    </div>
  );
}
