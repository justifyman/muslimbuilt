import Link from "next/link";
import type { GalleryCardData } from "@/lib/queries/gallery";

/** A compact row of thumbnails linking to gallery posts. */
export function GalleryStrip({ items }: { items: Pick<GalleryCardData, "id" | "title" | "media">[] }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {items.map((g) => (
        <Link key={g.id} href={`/gallery/${g.id}`} className="group block aspect-square overflow-hidden rounded-md" style={{ backgroundColor: g.media.color }} title={g.title}>
          {g.media.type === "video" ? (
            <video src={g.media.url} muted playsInline preload="metadata" className="size-full object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={g.media.thumbUrl ?? g.media.url} alt={g.title} loading="lazy" className="size-full object-cover transition-opacity group-hover:opacity-90" />
          )}
        </Link>
      ))}
    </div>
  );
}
