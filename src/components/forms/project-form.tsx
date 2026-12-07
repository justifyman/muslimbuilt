"use client";

import { Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROJECT_STATUSES, type LinkItem, type Media, type ProjectStatus } from "@/db/enums";
import { createProject, updateProject } from "@/lib/actions/projects";
import { PROJECT_CATEGORIES, PROJECT_STATUS_META } from "@/lib/constants";
import { cn, normalizeTags } from "@/lib/utils";
import { type Contributor, ContributorsInput } from "./contributors-input";
import { Field, FormSection } from "./field";
import { ImageUpload, MultiImageUpload } from "./image-upload";
import { LinksInput } from "./links-input";
import { MarkdownEditor } from "./markdown-editor";
import { TagInput } from "./tag-input";

export type ProjectFormValues = {
  title: string;
  summary: string;
  description: string;
  cover: Media | null;
  images: Media[];
  category: string;
  tags: string[];
  status: ProjectStatus;
  links: LinkItem[];
  contributors: Contributor[];
};


export function ProjectForm({
  initial,
  projectId,
  ownerUsername,
  canManageTeam = true,
}: {
  initial: ProjectFormValues;
  projectId?: string;
  ownerUsername: string;
  canManageTeam?: boolean;
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof ProjectFormValues>(k: K, value: ProjectFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const input = {
        title: v.title,
        summary: v.summary,
        description: v.description,
        cover: v.cover,
        images: v.images,
        category: v.category,
        tags: v.tags,
        status: v.status,
        links: v.links.filter((l) => l.label.trim() || l.url.trim()),
        contributors: v.contributors.map((c) => ({ username: c.username, role: c.role.trim() || "Contributor" })),
      };
      const res = projectId ? await updateProject(projectId, input) : await createProject(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(projectId ? "Project updated" : "Project created");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <FormSection title="About the project">
        <Field label="Title" htmlFor="title" error={errors.title}>
          <Input id="title" value={v.title} onChange={(e) => set("title", e.target.value)} maxLength={100} placeholder="What's it called?" className="h-11 text-base" aria-invalid={!!errors.title} />
        </Field>
        <Field label="Summary" htmlFor="summary" error={errors.summary} hint={`${v.summary.length}/200 — shown on cards.`}>
          <Input id="summary" value={v.summary} onChange={(e) => set("summary", e.target.value)} maxLength={200} placeholder="One sentence on what it is and why it matters" aria-invalid={!!errors.summary} />
        </Field>
        <Field label="Status">
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Status">
            {PROJECT_STATUSES.map((s) => {
              const meta = PROJECT_STATUS_META[s];
              const on = v.status === s;
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set("status", s)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md border p-3 text-left text-sm font-medium transition-all",
                    on ? "border-primary bg-accent/60 ring-2 ring-primary/20" : "hover:border-primary/40 hover:bg-muted/50",
                  )}
                >
                  <span className={cn("grid size-7 place-items-center rounded-md", meta.className)}>
                    <meta.icon className="size-4" />
                  </span>
                  {meta.label}
                </button>
              );
            })}
          </div>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" error={errors.category}>
            <Select value={v.category} onValueChange={(c) => set("category", c)}>
              <SelectTrigger className="w-full" aria-invalid={!!errors.category}>
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Tags" optional>
            <TagInput value={v.tags} onChange={(t) => set("tags", t)} prefix="#" normalize={(s) => normalizeTags(s)[0] ?? ""} />
          </Field>
        </div>
        <Field label="Description" htmlFor="description" optional>
          <MarkdownEditor
            id="description"
            value={v.description}
            onChange={(d) => set("description", d)}
            rows={10}
            maxLength={20000}
            placeholder={"## The idea\n\n## Progress so far\n\n## What's next / what help we need"}
          />
        </Field>
      </FormSection>

      <FormSection title="Visuals" description="A cover for cards and a gallery of progress, sketches or final shots.">
        <Field label="Cover" optional hint="Defaults to the first gallery image.">
          <ImageUpload kind="cover" shape="wide" value={v.cover} onChange={(m) => set("cover", m)} label="Upload a cover" />
        </Field>
        <Field label="Gallery" optional hint="Up to 12 images.">
          <MultiImageUpload value={v.images} onChange={(m) => set("images", m)} max={12} />
        </Field>
      </FormSection>

      <FormSection title="Team & links">
        <Field
          label="Contributors"
          optional
          error={errors.contributors}
          hint={canManageTeam ? "They'll be notified and the project will appear on their profile." : "Only the project owner can change the team."}
        >
          {canManageTeam ? (
            <ContributorsInput value={v.contributors} onChange={(c) => set("contributors", c)} excludeUsername={ownerUsername} />
          ) : (
            <p className="text-sm text-muted-foreground">{v.contributors.map((c) => `@${c.username}`).join(", ") || "No contributors"}</p>
          )}
        </Field>
        <Field label="Links" optional hint="Live site, repository, case study, crowdfunding page…">
          <LinksInput value={v.links} onChange={(l) => set("links", l)} error={errors.links} />
        </Field>
      </FormSection>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-32 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {projectId ? "Save changes" : "Create project"}
        </Button>
      </div>
    </form>
  );
}
