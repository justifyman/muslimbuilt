"use client";

import { Loader2, Plus, Trash2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CommunityIcon } from "@/components/communities/community-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CommunityRule, Media } from "@/db/schema";
import { createCommunity, updateCommunity } from "@/lib/actions/communities";
import { COMMUNITY_COLORS, CREATIVE_FIELDS } from "@/lib/constants";
import { cn, slugify } from "@/lib/utils";
import { Field, FormSection } from "./field";
import { ImageUpload } from "./image-upload";

export type CommunityFormValues = {
  name: string;
  slug: string;
  description: string;
  category: string | null;
  color: string;
  iconUrl: string | null;
  bannerUrl: string | null;
  rules: CommunityRule[];
};

const asMedia = (url: string | null): Media | null => (url ? { url, width: 1, height: 1 } : null);

export function CommunityForm({ initial, communityId }: { initial: CommunityFormValues; communityId?: string }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!communityId);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof CommunityFormValues>(k: K, value: CommunityFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const input = { ...v, rules: v.rules.filter((r) => r.title.trim()) };
      const res = communityId ? await updateCommunity(communityId, input) : await createCommunity(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(communityId ? "Community updated" : "Community created — welcome, moderator!");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <FormSection title="Identity">
        <div className="relative">
          <ImageUpload kind="cover" shape="wide" label="Upload a banner" value={asMedia(v.bannerUrl)} onChange={(m) => set("bannerUrl", m?.url ?? null)} />
          <div className="absolute -bottom-6 left-5 flex items-end gap-3">
            <ImageUpload kind="logo" shape="circle" label="Upload icon" value={asMedia(v.iconUrl)} onChange={(m) => set("iconUrl", m?.url ?? null)} className="rounded-md border-4 border-card bg-card" />
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" error={errors.name}>
            <Input
              id="name"
              value={v.name}
              maxLength={50}
              onChange={(e) => {
                set("name", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value).slice(0, 40));
              }}
              placeholder="e.g. Islamic Geometry"
            />
          </Field>
          <Field label="URL" htmlFor="slug" error={errors.slug} hint={communityId ? "URLs can't be changed." : undefined}>
            <div className="flex items-center rounded-md border border-input pl-3 text-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
              <span className="text-muted-foreground">c/</span>
              <input
                id="slug"
                value={v.slug}
                disabled={!!communityId}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                }}
                className="h-8 flex-1 bg-transparent pr-3 outline-none disabled:opacity-60"
              />
            </div>
          </Field>
        </div>
        <Field label="Description" htmlFor="description" error={errors.description}>
          <Textarea id="description" value={v.description} maxLength={500} rows={3} onChange={(e) => set("description", e.target.value)} placeholder="What is this community about? Who is it for?" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Creative field" optional>
            <Select value={v.category ?? "none"} onValueChange={(val) => set("category", val === "none" ? null : val)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {CREATIVE_FIELDS.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Accent colour">
            <div className="flex flex-wrap items-center gap-2">
              {COMMUNITY_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set("color", c)}
                  aria-label={`Colour ${c}`}
                  aria-pressed={v.color === c}
                  className={cn("size-7 rounded-md ring-offset-2 ring-offset-card transition-all", v.color === c && "ring-2 ring-foreground")}
                  style={{ backgroundColor: c }}
                />
              ))}
              <CommunityIcon community={{ name: v.name || "?", iconUrl: v.iconUrl, color: v.color }} className="ml-2 size-7 text-[11px]" />
            </div>
          </Field>
        </div>
      </FormSection>

      <FormSection title="Rules" description="Clear rules make moderation fair. You can change these any time.">
        <div className="grid gap-3">
          {v.rules.map((r, i) => (
            <div key={i} className="grid gap-2 rounded-md border p-3">
              <div className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-[13px] font-semibold">{i + 1}</span>
                <Input
                  value={r.title}
                  maxLength={100}
                  placeholder="Rule title"
                  onChange={(e) => set("rules", v.rules.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                />
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => set("rules", v.rules.filter((_, j) => j !== i))} aria-label="Remove rule">
                  <Trash2 />
                </Button>
              </div>
              <Textarea
                value={r.description ?? ""}
                maxLength={500}
                rows={2}
                placeholder="Explain the rule (optional)"
                onChange={(e) => set("rules", v.rules.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))}
              />
            </div>
          ))}
          {v.rules.length < 15 ? (
            <Button type="button" variant="outline" className="w-fit" onClick={() => set("rules", [...v.rules, { title: "", description: "" }])}>
              <Plus /> Add rule
            </Button>
          ) : null}
        </div>
      </FormSection>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-36 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {communityId ? "Save changes" : "Create community"}
        </Button>
      </div>
    </form>
  );
}
