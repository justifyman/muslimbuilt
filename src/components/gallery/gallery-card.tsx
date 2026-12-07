"use client";

import { Heart, MessageCircle, Play } from "@/components/icons";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useActionFeedback } from "@/components/shared/use-action";
import { toggleSave } from "@/lib/actions/social";
import type { GalleryCardData } from "@/lib/queries/gallery";
import { cn, formatCount } from "@/lib/utils";
import { LikeButton } from "./like-button";

export const galleryRatio = (m: { width: number; height: number }) => Math.min(Math.max(m.height / m.width, 0.5), 1.8);

/** Image-first card: the work fills the card; actions appear on hover/focus. */
export function GalleryCard({ item, showAuthor = true }: { item: GalleryCardData; showAuthor?: boolean }) {
  const m = item.media;
  const [saved, setSaved] = useState(item.saved);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  const video = useRef<HTMLVideoElement>(null);

  function toggle() {
    const prev = saved;
    setSaved(!prev);
    startTransition(async () => {
      const res = await toggleSave("gallery", item.id);
      if (feedback(res)) {
        setSaved(res.data!.saved);
        toast.success(res.data!.saved ? "Saved" : "Removed from saved");
      } else setSaved(prev);
    });
  }

  return (
    <article className="group">
      <div
        className="relative overflow-hidden rounded-md"
        style={{ backgroundColor: m.color ?? "var(--muted)" }}
        onMouseEnter={() => void video.current?.play().catch(() => {})}
        onMouseLeave={() => video.current?.pause()}
      >
        <div style={{ paddingBottom: `${galleryRatio(m) * 100}%` }} />
        {m.type === "video" ? (
          <>
            <video ref={video} src={m.url} muted loop playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
            <span className="absolute top-3 left-3 grid size-7 place-items-center rounded-md bg-black/55 text-white">
              <Play className="size-3.5" />
            </span>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={m.thumbUrl ?? m.url}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />
        <Link href={`/gallery/${item.id}`} className="absolute inset-0 rounded-md focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none">
          <span className="sr-only">{item.title}</span>
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={toggle}
          aria-pressed={saved}
          className={cn(
            "absolute top-2.5 right-2.5 h-10 rounded-md px-4 text-[15px] font-bold transition-[opacity,background-color] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 group-focus-within:opacity-100",
            saved ? "bg-black text-white" : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {saved ? "Saved" : "Save"}
        </button>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <span className="line-clamp-2 text-sm font-medium text-white drop-shadow">{item.title}</span>
          <LikeButton id={item.id} liked={item.liked} count={item.likeCount} variant="overlay" className="pointer-events-auto shrink-0" />
        </div>
      </div>
      {showAuthor ? (
        <div className="mt-2 flex items-center gap-2 px-1">
          <Link href={`/u/${item.author.username}`} className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground">
            <UserAvatar user={item.author} className="size-6 text-[9px]" />
            <span className="truncate font-medium">{item.author.displayName}</span>
          </Link>
          <span className="flex items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
            <span className="flex items-center gap-0.5" title={`${item.likeCount} likes`}>
              <Heart className="size-3" /> {formatCount(item.likeCount)}
            </span>
            {item.commentCount ? (
              <span className="flex items-center gap-0.5" title={`${item.commentCount} comments`}>
                <MessageCircle className="size-3" /> {formatCount(item.commentCount)}
              </span>
            ) : null}
          </span>
        </div>
      ) : null}
    </article>
  );
}
