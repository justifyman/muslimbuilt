"use client";

import { Eye, Loader2, PenLine } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CommunityIcon } from "@/components/communities/community-icon";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { POST_TYPES, type Media, type PostType } from "@/db/enums";
import { createPost, updatePost } from "@/lib/actions/posts";
import { POST_TYPE_META } from "@/lib/constants";
import { cn, normalizeTags } from "@/lib/utils";
import { Field } from "./field";
import { MultiImageUpload } from "./image-upload";
import { TagInput } from "./tag-input";

type CommunityOption = { id: string; slug: string; name: string; iconUrl: string | null; color: string };

export type PostFormValues = {
  communityId: string;
  type: PostType;
  title: string;
  body: string;
  images: Media[];
  linkUrl: string;
  tags: string[];
  projectId: string | null;
};

export function PostForm({
  communities,
  projects,
  initial,
  postId,
}: {
  communities: CommunityOption[];
  projects: { id: string; title: string }[];
  initial: PostFormValues;
  postId?: string;
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState(false);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof PostFormValues>(k: K, value: PostFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const input = { ...v, projectId: v.projectId || null };
      const res = postId ? await updatePost(postId, input) : await createPost(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(postId ? "Post updated" : "Posted!");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-md border bg-card p-5 sm:p-6">
      <Field label="Community" error={errors.communityId}>
        <Select value={v.communityId} onValueChange={(val) => set("communityId", val)} disabled={!!postId}>
          <SelectTrigger className="h-10 w-full sm:w-80" aria-invalid={!!errors.communityId}>
            <SelectValue placeholder="Choose a community" />
          </SelectTrigger>
          <SelectContent>
            {communities.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <CommunityIcon community={c} className="size-5 text-[8px]" />
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Type of post">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {POST_TYPES.map((t) => {
            const meta = POST_TYPE_META[t];
            const Icon = meta.icon;
            const on = v.type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => set("type", t)}
                aria-pressed={on}
                className={cn(
                  "flex items-start gap-2.5 rounded-md border p-3 text-left transition-all",
                  on ? "border-primary bg-accent/60 ring-2 ring-primary/20" : "hover:border-primary/40 hover:bg-muted/50",
                )}
              >
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-md", meta.className)}>
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{meta.label}</span>
                  <span className="block text-[12px] text-muted-foreground">{meta.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Title" htmlFor="title" error={errors.title}>
        <Input
          id="title"
          value={v.title}
          onChange={(e) => set("title", e.target.value)}
          maxLength={300}
          placeholder="A clear, specific title"
          className="h-11 text-base"
          aria-invalid={!!errors.title}
        />
        <span className="justify-self-end text-[12px] text-muted-foreground tabular-nums">{v.title.length}/300</span>
      </Field>

      <Field label="Body" htmlFor="body" optional error={errors.body}>
        <div className="overflow-hidden rounded-md border">
          <div className="flex gap-1 border-b bg-muted/40 px-2 py-1">
            <Button type="button" size="xs" variant={preview ? "ghost" : "secondary"} onClick={() => setPreview(false)}>
              <PenLine /> Write
            </Button>
            <Button type="button" size="xs" variant={preview ? "secondary" : "ghost"} onClick={() => setPreview(true)}>
              <Eye /> Preview
            </Button>
          </div>
          {preview ? (
            <div className="min-h-40 p-3">
              {v.body.trim() ? <Markdown>{v.body}</Markdown> : <p className="text-sm text-muted-foreground">Nothing to preview.</p>}
            </div>
          ) : (
            <Textarea
              id="body"
              value={v.body}
              onChange={(e) => set("body", e.target.value)}
              rows={8}
              placeholder="Share context, process, what you need feedback on… Markdown is supported."
              className="min-h-40 rounded-none border-0 shadow-none focus-visible:ring-0"
            />
          )}
        </div>
      </Field>

      <Field label="Images" optional hint="Up to 10. The first image is the cover.">
        <MultiImageUpload value={v.images} onChange={(imgs) => set("images", imgs)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Link" htmlFor="link" optional error={errors.linkUrl} hint="YouTube links are embedded.">
          <Input id="link" value={v.linkUrl} onChange={(e) => set("linkUrl", e.target.value)} placeholder="https://" />
        </Field>
        <Field label="Related project" optional hint="Link this post to one of your projects.">
          <Select value={v.projectId ?? "none"} onValueChange={(val) => set("projectId", val === "none" ? null : val)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No project</SelectItem>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <Field label="Tags" optional hint="Help people find your post. Up to 8.">
        <TagInput value={v.tags} onChange={(t) => set("tags", t)} prefix="#" normalize={(s) => normalizeTags(s)[0] ?? ""} />
      </Field>

      <div className="flex justify-end gap-2 border-t pt-5">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-28 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {postId ? "Save changes" : "Post"}
        </Button>
      </div>
    </form>
  );
}
