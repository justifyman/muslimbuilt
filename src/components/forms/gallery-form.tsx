"use client";

import { Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GALLERY_CATEGORIES, type GalleryCategory, type Media } from "@/db/enums";
import { createGalleryItem, updateGalleryItem } from "@/lib/actions/gallery";
import { GALLERY_CATEGORY_LABELS, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, toMB } from "@/lib/constants";
import { cn, normalizeTags } from "@/lib/utils";
import { Field } from "./field";
import { ImageUpload, MultiImageUpload } from "./image-upload";
import { MarkdownEditor } from "./markdown-editor";
import { TagInput } from "./tag-input";

export type GalleryFormValues = {
  media: Media | null;
  extraMedia: Media[];
  title: string;
  description: string;
  category: GalleryCategory | "";
  tags: string[];
  projectId: string | null;
};

export function GalleryForm({
  initial,
  itemId,
  projects,
}: {
  initial: GalleryFormValues;
  itemId?: string;
  projects: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof GalleryFormValues>(k: K, value: GalleryFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!v.media) {
      setErrors({ media: "Add an image or video of your work" });
      toast.error("Add an image or video of your work");
      return;
    }
    startTransition(async () => {
      const input = {
        media: v.media!,
        extraMedia: v.extraMedia,
        title: v.title,
        description: v.description,
        category: v.category as GalleryCategory,
        tags: v.tags,
        projectId: v.projectId,
      };
      const res = itemId ? await updateGalleryItem(itemId, input) : await createGalleryItem(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(itemId ? "Changes saved" : "Shared to the gallery");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 rounded-md border bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-8">
      <div className="grid content-start gap-4">
        <Field label="Your work" error={errors.media} hint={`JPG, PNG, WebP or GIF up to ${toMB(MAX_IMAGE_BYTES)} MB, or MP4, WebM or MOV video up to ${toMB(MAX_VIDEO_BYTES)} MB.`}>
          <ImageUpload
            kind="media"
            shape="free"
            allowVideo
            value={v.media}
            onChange={(m) => {
              set("media", m);
              if (m)
                setErrors((e) => {
                  const next = { ...e };
                  delete next.media;
                  return next;
                });
              if (m && m.type === "video" && !v.category) set("category", "video");
            }}
            label="Upload an image or video"
            hint="Drag & drop, or click to browse"
          />
        </Field>
        <Field label="More images" optional hint="Process shots, details or alternate views — up to 9.">
          <MultiImageUpload value={v.extraMedia} onChange={(m) => set("extraMedia", m)} max={9} />
        </Field>
      </div>

      <div className="grid content-start gap-5">
        <Field label="Title" htmlFor="title" error={errors.title}>
          <Input
            id="title"
            value={v.title}
            onChange={(e) => set("title", e.target.value)}
            maxLength={120}
            placeholder="Name your piece"
            className="h-11 text-base"
            aria-invalid={!!errors.title}
          />
        </Field>
        <Field label="Category" error={errors.category}>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Category">
            {GALLERY_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={v.category === c}
                onClick={() => set("category", c)}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-sm transition-colors",
                  v.category === c ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40 hover:bg-muted",
                )}
              >
                {GALLERY_CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Description" htmlFor="description" optional error={errors.description}>
          <MarkdownEditor
            id="description"
            value={v.description}
            onChange={(d) => set("description", d)}
            rows={6}
            maxLength={5000}
            placeholder="The story behind it — process, tools, materials, inspiration…"
          />
        </Field>
        <Field label="Tags" optional hint="Mediums, tools, themes. Up to 8.">
          <TagInput value={v.tags} onChange={(t) => set("tags", t)} prefix="#" normalize={(s) => normalizeTags(s)[0] ?? ""} />
        </Field>
        {projects.length ? (
          <Field label="Part of a project" optional>
            <Select value={v.projectId ?? "none"} onValueChange={(val) => set("projectId", val === "none" ? null : val)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not part of a project</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : null}
        <div className="flex justify-end gap-2 border-t pt-5">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" className="min-w-28 rounded-md" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : null}
            {itemId ? "Save changes" : "Publish"}
          </Button>
        </div>
      </div>
    </form>
  );
}
