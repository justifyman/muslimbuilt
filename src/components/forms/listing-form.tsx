"use client";

import { Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LISTING_CATEGORIES, type ListingCategory, type Media, type SocialLinks } from "@/db/enums";
import { createListing, updateListing } from "@/lib/actions/listings";
import { LISTING_CATEGORY_META } from "@/lib/constants";
import { cn, normalizeTags } from "@/lib/utils";
import { Field, FormSection } from "./field";
import { ImageUpload } from "./image-upload";
import { MarkdownEditor } from "./markdown-editor";
import { SocialLinksInput } from "./social-links-input";
import { TagInput } from "./tag-input";

export type ListingFormValues = {
  name: string;
  tagline: string;
  description: string;
  category: ListingCategory | "";
  logo: Media | null;
  cover: Media | null;
  website: string;
  links: SocialLinks;
  location: string;
  tags: string[];
};


export function ListingForm({ initial, listingId }: { initial: ListingFormValues; listingId?: string }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof ListingFormValues>(k: K, value: ListingFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const input = {
        name: v.name,
        tagline: v.tagline,
        description: v.description,
        category: v.category as ListingCategory,
        logoUrl: v.logo?.url ?? null,
        cover: v.cover,
        website: v.website,
        links: v.links,
        location: v.location,
        tags: v.tags,
      };
      const res = listingId ? await updateListing(listingId, input) : await createListing(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(listingId ? "Listing updated" : "Your listing is live");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <FormSection title="What are you listing?" description="Pick the category that fits best — it decides where people find you.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Category">
          {LISTING_CATEGORIES.map((c) => {
            const meta = LISTING_CATEGORY_META[c];
            const on = v.category === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set("category", c)}
                className={cn(
                  "flex items-start gap-3 rounded-md border p-3 text-left transition-all",
                  on ? "border-primary bg-accent/60 ring-2 ring-primary/20" : "hover:border-primary/40 hover:bg-muted/50",
                )}
              >
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-md", meta.className)}>
                  <meta.icon className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{meta.label}</span>
                  <span className="block text-[13px] text-muted-foreground">{meta.description}</span>
                </span>
              </button>
            );
          })}
        </div>
        {errors.category ? <p className="text-[13px] font-medium text-destructive">{errors.category}</p> : null}
      </FormSection>

      <FormSection title="The basics">
        <div className="flex flex-col gap-5 sm:flex-row">
          <Field label="Logo" optional>
            <ImageUpload kind="logo" shape="square" value={v.logo} onChange={(m) => set("logo", m)} label="Upload logo" />
          </Field>
          <div className="grid flex-1 gap-5">
            <Field label="Name" htmlFor="name" error={errors.name}>
              <Input id="name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={80} placeholder="e.g. Noor Studio" aria-invalid={!!errors.name} />
            </Field>
            <Field label="Tagline" htmlFor="tagline" error={errors.tagline} hint={`${v.tagline.length}/140 — one line that says what it is.`}>
              <Input
                id="tagline"
                value={v.tagline}
                onChange={(e) => set("tagline", e.target.value)}
                maxLength={140}
                placeholder="Brand identity studio for halal food and lifestyle brands"
                aria-invalid={!!errors.tagline}
              />
            </Field>
          </div>
        </div>
        <Field label="Cover image" optional hint="Shown at the top of your listing page. Wide images (3:1) work best.">
          <ImageUpload kind="cover" shape="wide" value={v.cover} onChange={(m) => set("cover", m)} label="Upload a cover" />
        </Field>
        <Field label="About" htmlFor="description" optional error={errors.description}>
          <MarkdownEditor
            id="description"
            value={v.description}
            onChange={(d) => set("description", d)}
            maxLength={10000}
            placeholder="What do you make or offer? Who is it for? Notable work, clients or milestones…"
          />
        </Field>
      </FormSection>

      <FormSection title="Links & details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Website" htmlFor="website" optional error={errors.website}>
            <Input id="website" value={v.website} onChange={(e) => set("website", e.target.value)} placeholder="https://" aria-invalid={!!errors.website} />
          </Field>
          <Field label="Location" htmlFor="location" optional error={errors.location}>
            <Input id="location" value={v.location} onChange={(e) => set("location", e.target.value)} maxLength={80} placeholder="City, country — or Remote" />
          </Field>
        </div>
        <Field label="Social profiles" optional>
          <SocialLinksInput value={v.links} onChange={(l) => set("links", l)} errors={errors} />
        </Field>
        <Field label="Tags" optional hint="Up to 8 — services, mediums, industries.">
          <TagInput value={v.tags} onChange={(t) => set("tags", t)} prefix="#" normalize={(s) => normalizeTags(s)[0] ?? ""} />
        </Field>
      </FormSection>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-32 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {listingId ? "Save changes" : "Publish listing"}
        </Button>
      </div>
    </form>
  );
}
