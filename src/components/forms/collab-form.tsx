"use client";

import { Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COLLAB_TYPES, COMPENSATIONS, CONTACT_METHODS, LOCATION_TYPES } from "@/db/enums";
import { createCollab, updateCollab } from "@/lib/actions/collabs";
import { COLLAB_TYPE_LABELS, COMPENSATION_LABELS, CONTACT_METHOD_LABELS, LOCATION_TYPE_LABELS, SKILL_SUGGESTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Field, FormSection } from "./field";
import { MarkdownEditor } from "./markdown-editor";
import { TagInput } from "./tag-input";

export type CollabFormValues = {
  title: string;
  description: string;
  roles: string[];
  collabType: (typeof COLLAB_TYPES)[number];
  compensation: (typeof COMPENSATIONS)[number];
  locationType: (typeof LOCATION_TYPES)[number];
  location: string;
  contactMethod: (typeof CONTACT_METHODS)[number];
  contactValue: string;
  projectId: string | null;
};


function Segmented<T extends string>({
  options,
  value,
  onChange,
  labels,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  labels: Record<T, string>;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={cn(
            "rounded-md border px-3 py-1.5 text-sm transition-colors",
            value === o ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40 hover:bg-muted",
          )}
        >
          {labels[o]}
        </button>
      ))}
    </div>
  );
}

export function CollabForm({
  initial,
  collabId,
  projects,
}: {
  initial: CollabFormValues;
  collabId?: string;
  projects: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof CollabFormValues>(k: K, value: CollabFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = collabId ? await updateCollab(collabId, v) : await createCollab(v);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(collabId ? "Collaboration updated" : "Your request is live");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <FormSection title="What are you looking for?">
        <Field label="Title" htmlFor="title" error={errors.title}>
          <Input
            id="title"
            value={v.title}
            onChange={(e) => set("title", e.target.value)}
            maxLength={140}
            placeholder="e.g. Illustrator for a children's book about the Prophets' animals"
            className="h-11 text-base"
            aria-invalid={!!errors.title}
          />
        </Field>
        <Field label="Roles & skills needed" error={errors.roles} hint="Press Enter after each. Up to 10.">
          <TagInput value={v.roles} onChange={(r) => set("roles", r)} suggestions={SKILL_SUGGESTIONS} max={10} placeholder="e.g. Illustration" invalid={!!errors.roles} />
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description}>
          <MarkdownEditor
            id="description"
            value={v.description}
            onChange={(d) => set("description", d)}
            rows={9}
            maxLength={10000}
            invalid={!!errors.description}
            placeholder={"What's the project? What will the collaborator do? Timeline, scope, and what you bring to the table."}
          />
        </Field>
        {projects.length ? (
          <Field label="Related project" optional>
            <Select value={v.projectId ?? "none"} onValueChange={(val) => set("projectId", val === "none" ? null : val)}>
              <SelectTrigger className="w-full sm:w-80">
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
        ) : null}
      </FormSection>

      <FormSection title="Terms">
        <Field label="Type of collaboration">
          <Segmented label="Type of collaboration" options={COLLAB_TYPES} value={v.collabType} onChange={(x) => set("collabType", x)} labels={COLLAB_TYPE_LABELS} />
        </Field>
        <Field label="Compensation">
          <Segmented label="Compensation" options={COMPENSATIONS} value={v.compensation} onChange={(x) => set("compensation", x)} labels={COMPENSATION_LABELS} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Where">
            <Segmented label="Where" options={LOCATION_TYPES} value={v.locationType} onChange={(x) => set("locationType", x)} labels={LOCATION_TYPE_LABELS} />
          </Field>
          <Field label="Location" htmlFor="location" optional={v.locationType === "remote"} error={errors.location}>
            <Input
              id="location"
              value={v.location}
              onChange={(e) => set("location", e.target.value)}
              maxLength={80}
              placeholder={v.locationType === "remote" ? "Time zone or region preference" : "City, country"}
              aria-invalid={!!errors.location}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="How should people reach you?">
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Contact method">
          {CONTACT_METHODS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={v.contactMethod === m}
              onClick={() => set("contactMethod", m)}
              className={cn(
                "rounded-md border p-3 text-left text-sm transition-all",
                v.contactMethod === m ? "border-primary bg-accent/60 ring-2 ring-primary/20" : "hover:border-primary/40 hover:bg-muted/50",
              )}
            >
              <span className="block font-medium">{CONTACT_METHOD_LABELS[m]}</span>
              <span className="mt-0.5 block text-[12px] text-muted-foreground">
                {m === "in_app"
                  ? "People send a short note; you see who's interested and get notified."
                  : m === "email"
                    ? "Signed-in members see your email address."
                    : "Send people to a form or application page."}
              </span>
            </button>
          ))}
        </div>
        {v.contactMethod !== "in_app" ? (
          <Field label={v.contactMethod === "email" ? "Email address" : "Application link"} htmlFor="contactValue" error={errors.contactValue}>
            <Input
              id="contactValue"
              type={v.contactMethod === "email" ? "email" : "text"}
              value={v.contactValue}
              onChange={(e) => set("contactValue", e.target.value)}
              placeholder={v.contactMethod === "email" ? "you@studio.com" : "https://"}
              aria-invalid={!!errors.contactValue}
            />
          </Field>
        ) : null}
      </FormSection>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-32 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {collabId ? "Save changes" : "Post request"}
        </Button>
      </div>
    </form>
  );
}
