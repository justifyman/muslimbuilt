"use client";

import { ImagePlus, Loader2, Plus, Upload, X } from "@/components/icons";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Media } from "@/db/schema";
import { cn } from "@/lib/utils";
import { uploadFile, type UploadKind } from "./upload";

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const VIDEO_ACCEPT = "video/mp4,video/webm,video/quicktime";

function useDrop(onFiles: (files: File[]) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    props: {
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        setOver(true);
      },
      onDragLeave: () => setOver(false),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setOver(false);
        const files = Array.from(e.dataTransfer.files ?? []);
        if (files.length) onFiles(files);
      },
    },
  };
}

/** Single image (or video) upload with preview. */
export function ImageUpload({
  kind,
  value,
  onChange,
  allowVideo = false,
  shape = "wide",
  label = "Upload image",
  hint,
  className,
}: {
  kind: UploadKind;
  value: Media | null;
  onChange: (m: Media | null) => void;
  allowVideo?: boolean;
  shape?: "circle" | "square" | "wide" | "free";
  label?: string;
  hint?: string;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  async function handle(files: File[]) {
    const file = files[0];
    if (!file) return;
    setProgress(0);
    try {
      onChange(await uploadFile(file, kind, { allowVideo, onProgress: setProgress }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }
  const drop = useDrop(handle);

  const shapeClass = {
    circle: "size-24 rounded-md",
    square: "size-24 rounded-md",
    wide: "aspect-[3/1] w-full rounded-md",
    free: "min-h-56 w-full rounded-md",
  }[shape];

  return (
    <div className={cn("relative", (shape === "circle" || shape === "square") && "w-fit", className)}>
      <button
        type="button"
        onClick={() => input.current?.click()}
        {...drop.props}
        className={cn(
          "group relative grid place-items-center overflow-hidden border-2 border-dashed bg-muted/40 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-accent/40",
          shapeClass,
          drop.over && "border-primary bg-accent/60",
          value && "border-solid border-transparent",
        )}
        aria-label={label}
      >
        {value ? (
          value.type === "video" ? (
            <video src={value.url} className="size-full object-cover" muted playsInline />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value.thumbUrl ?? value.url}
              alt=""
              className={cn("size-full", shape === "free" ? "max-h-[28rem] object-contain" : "object-cover")}
              style={{ backgroundColor: value.color }}
            />
          )
        ) : (
          <div className="flex flex-col items-center gap-1.5 p-3 text-center">
            {shape === "circle" || shape === "square" ? <ImagePlus className="size-5" /> : <Upload className="size-6" />}
            {shape === "wide" || shape === "free" ? (
              <>
                <span className="text-sm font-medium text-foreground">{label}</span>
                <span className="text-[12px]">{hint ?? "Drag & drop or click to browse"}</span>
              </>
            ) : null}
          </div>
        )}
        {value ? (
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
            Replace
          </span>
        ) : null}
        {progress !== null ? (
          <span className="absolute inset-0 grid place-items-center bg-background/80">
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Loader2 className="size-4 animate-spin" />
              {progress < 1 ? `${Math.round(progress * 100)}%` : "Processing…"}
            </span>
          </span>
        ) : null}
      </button>
      {value ? (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-md border bg-background text-muted-foreground shadow-sm hover:text-foreground"
          aria-label="Remove"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
      <input
        ref={input}
        type="file"
        accept={allowVideo ? `${IMAGE_ACCEPT},${VIDEO_ACCEPT}` : IMAGE_ACCEPT}
        className="hidden"
        onChange={(e) => handle(Array.from(e.target.files ?? []))}
      />
    </div>
  );
}

/** Several images, shown as a grid of thumbnails. */
export function MultiImageUpload({
  value,
  onChange,
  max = 10,
  className,
}: {
  value: Media[];
  onChange: (m: Media[]) => void;
  max?: number;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);
  // Uploads finish asynchronously; read the freshest list when appending.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  async function handle(files: File[]) {
    const room = max - latest.current.length;
    const batch = files.filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (files.length > room) toast.message(`You can add up to ${max} images.`);
    if (!batch.length) return;
    setPending((n) => n + batch.length);
    for (const file of batch) {
      try {
        const media = await uploadFile(file, "media");
        latest.current = [...latest.current, media];
        onChange(latest.current);
      } catch (err) {
        toast.error(`${file.name}: ${(err as Error).message}`);
      } finally {
        setPending((n) => n - 1);
      }
    }
    if (input.current) input.current.value = "";
  }
  const drop = useDrop(handle);

  return (
    <div className={cn("grid grid-cols-3 gap-2 sm:grid-cols-4", className)} {...drop.props}>
      {value.map((m, i) => (
        <div key={m.url} className="group relative aspect-square overflow-hidden rounded-md border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.thumbUrl ?? m.url} alt="" className="size-full object-cover" style={{ backgroundColor: m.color }} />
          {i === 0 ? (
            <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white">
              Cover
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => onChange(value.filter((x) => x.url !== m.url))}
            className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-md bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
            aria-label="Remove image"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
      {Array.from({ length: pending }).map((_, i) => (
        <div key={`p${i}`} className="grid aspect-square place-items-center rounded-md border bg-muted/60">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ))}
      {value.length + pending < max ? (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={cn(
            "grid aspect-square place-items-center rounded-md border-2 border-dashed text-muted-foreground transition-colors hover:border-primary/50 hover:bg-accent/40",
            drop.over && "border-primary bg-accent/60",
          )}
        >
          <span className="flex flex-col items-center gap-1 text-[12px]">
            <Plus className="size-5" />
            Add images
          </span>
        </button>
      ) : null}
      <input
        ref={input}
        type="file"
        multiple
        accept={IMAGE_ACCEPT}
        className="hidden"
        onChange={(e) => handle(Array.from(e.target.files ?? []))}
      />
    </div>
  );
}
