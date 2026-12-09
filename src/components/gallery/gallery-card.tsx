"use client";

import { MessageCircle, Play, Upvote } from "@/components/icons";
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

/**
 * A pin, as Pinterest draws one: the work in a rounded box at its own shape, which darkens under
 * the pointer to show Save at the top and a like at the bottom; the title and author underneath.
 */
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
        className="relative overflow-hidden rounded-2xl"
        style={{ backgroundColor: m.color ?? "var(--muted)" }}
        onMouseEnter={() => void video.current?.play().catch(() => {})}
        onMouseLeave={() => video.current?.pause()}
      >
        <div style={{ paddingBottom: `${galleryRatio(m) * 100}%` }} />
        {m.type === "video" ? (
          <>
            <video ref={video} src={m.url} muted loop playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
            <span className="absolute top-3 left-3 grid size-7 place-items-center rounded-full bg-black/55 text-white">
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
        <span className="pointer-events-none absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100" />
        <Link href={`/gallery/${item.id}`} className="absolute inset-0 rounded-2xl focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none">
          <span className="sr-only">{item.title}</span>
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={toggle}
          aria-pressed={saved}
          className={cn(
            "absolute top-3 right-3 h-11 rounded-full px-4 text-[14px] font-bold transition-[opacity,background-color] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 group-focus-within:opacity-100",
            saved ? "bg-black text-white" : "bg-white text-black hover:bg-white/90",
          )}
        >
          {saved ? "Saved" : "Save"}
        </button>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-end opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <LikeButton id={item.id} liked={item.liked} count={item.likeCount} variant="overlay" className="pointer-events-auto shrink-0" />
        </div>
      </div>
      <Link href={`/gallery/${item.id}`} className="mt-2 line-clamp-2 px-1 text-[14px] leading-[18px] font-semibold" tabIndex={-1}>
        {item.title}
      </Link>
      {showAuthor ? (
        <div className="mt-1.5 flex items-center gap-2 px-1">
          <Link href={`/u/${item.author.username}`} className="flex min-w-0 flex-1 items-center gap-2 text-[12px] text-muted-foreground hover:text-foreground">
            <UserAvatar user={item.author} className="size-6 text-[9px]" />
            <span className="truncate">{item.author.displayName}</span>
          </Link>
          <span className="flex items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
            <span className="flex items-center gap-1" title={`${item.likeCount} likes`}>
              <Upvote className="size-3" /> {formatCount(item.likeCount)}
            </span>
            {item.commentCount ? (
              <span className="flex items-center gap-1" title={`${item.commentCount} comments`}>
                <MessageCircle className="size-3" /> {formatCount(item.commentCount)}
              </span>
            ) : null}
          </span>
        </div>
      ) : null}
    </article>
  );
}
