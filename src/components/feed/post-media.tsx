"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Play } from "@/components/icons";
import { useRef, useState } from "react";
import type { Media } from "@/db/schema";
import { cn, hostname, youtubeId } from "@/lib/utils";

export function PostImages({ images, full = false }: { images: Media[]; full?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  if (!images.length) return null;

  const scrollTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  if (images.length === 1) {
    // As Reddit shows a picture: a full-width box as tall as the picture (up to a limit), with the
    // picture fitted inside on a blurred copy of itself.
    const m = images[0]!;
    const src = full ? m.url : (m.thumbUrl ?? m.url);
    return (
      <div
        className={cn("relative w-full overflow-hidden rounded-xl border", full ? "max-h-[80vh]" : "max-h-[540px]")}
        style={{ backgroundColor: m.color, aspectRatio: `${m.width} / ${m.height}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.thumbUrl ?? m.url} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" width={m.width} height={m.height} className="absolute inset-0 size-full object-contain" />
      </div>
    );
  }

  return (
    <div className="group/carousel relative overflow-hidden rounded-xl border bg-muted">
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto scrollbar-none"
      >
        {images.map((m, i) => (
          <div key={m.url} className="relative aspect-[4/3] w-full shrink-0 snap-center" style={{ backgroundColor: m.color }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={full ? m.url : (m.thumbUrl ?? m.url)}
              alt={`Image ${i + 1} of ${images.length}`}
              loading="lazy"
              className="size-full object-contain"
            />
          </div>
        ))}
      </div>
      <span className="absolute top-3 right-3 rounded-full bg-black/60 px-2 py-0.5 text-[12px] font-medium text-white tabular-nums">
        {index + 1}/{images.length}
      </span>
      {index > 0 ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            scrollTo(index - 1);
          }}
          className="absolute top-1/2 left-3 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 transition-opacity md:opacity-0 md:group-hover/carousel:opacity-100"
          aria-label="Previous image"
        >
          <ChevronLeft className="size-4" />
        </button>
      ) : null}
      {index < images.length - 1 ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            scrollTo(index + 1);
          }}
          className="absolute top-1/2 right-3 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 transition-opacity md:opacity-0 md:group-hover/carousel:opacity-100"
          aria-label="Next image"
        >
          <ChevronRight className="size-4" />
        </button>
      ) : null}
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
        {images.map((m, i) => (
          <span key={m.url} className={cn("size-1.5 rounded-full bg-white/60 transition-all", i === index && "w-4 bg-white")} />
        ))}
      </div>
    </div>
  );
}

export function LinkPreview({ url, embed = false }: { url: string; embed?: boolean }) {
  const yt = youtubeId(url);
  if (yt && embed) {
    return (
      <div className="aspect-video overflow-hidden rounded-xl border bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${yt}`}
          title="YouTube video"
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow ugc"
      onClick={(e) => e.stopPropagation()}
      className="relative z-10 flex items-center gap-3 overflow-hidden rounded-xl border bg-muted/40 p-2 pr-4 transition-colors hover:bg-muted"
    >
      {yt ? (
        <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" className="size-full object-cover" />
          <Play className="absolute inset-0 m-auto size-5 fill-white text-white" />
        </span>
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background">
          <ExternalLink className="size-4 text-muted-foreground" />
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{hostname(url)}</span>
        <span className="block truncate text-[12px] text-muted-foreground">{url}</span>
      </span>
    </a>
  );
}
