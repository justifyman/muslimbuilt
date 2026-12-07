import type { Media } from "@/db/enums";
import { cn } from "@/lib/utils";

/** A square preview of a piece of work, or its first letter when there's no image. */
export function Thumb({ media, label, className }: { media: Media | null | undefined; label: string; className?: string }) {
  const src = media ? (media.type === "video" ? media.thumbUrl : (media.thumbUrl ?? media.url)) : null;
  return (
    <span
      className={cn("grid size-14 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted text-lg font-semibold text-muted-foreground", className)}
      style={media?.color ? { backgroundColor: media.color } : undefined}
      aria-hidden
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        label.trim().slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
