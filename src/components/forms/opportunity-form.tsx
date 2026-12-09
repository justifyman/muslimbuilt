"use client";

import { Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { OPPORTUNITY_TYPES, type Media, type OpportunityType } from "@/db/enums";
import { createOpportunity, updateOpportunity } from "@/lib/actions/opportunities";
import { OPPORTUNITY_TYPE_META } from "@/lib/constants";
import { cn, normalizeTags } from "@/lib/utils";
import { Field, FormSection } from "./field";
import { ImageUpload } from "./image-upload";
import { MarkdownEditor } from "./markdown-editor";
import { TagInput } from "./tag-input";

export type OpportunityFormValues = {
  title: string;
  organization: string;
  type: OpportunityType | "";
  summary: string;
  description: string;
  eligibility: string;
  /** yyyy-mm-dd or "" for rolling */
  deadline: string;
  location: string;
  isRemote: boolean;
  compensation: string;
  applyUrl: string;
  cover: Media | null;
  tags: string[];
};


export function OpportunityForm({ initial, oppId }: { initial: OpportunityFormValues; oppId?: string }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof OpportunityFormValues>(k: K, value: OpportunityFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const input = { ...v, type: v.type as OpportunityType, deadline: v.deadline || null };
      const res = oppId ? await updateOpportunity(oppId, input) : await createOpportunity(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(oppId ? "Opportunity updated" : "Opportunity posted");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <FormSection title="Type of opportunity">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Type">
          {OPPORTUNITY_TYPES.map((t) => {
            const meta = OPPORTUNITY_TYPE_META[t];
            const on = v.type === t;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set("type", t)}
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
        {errors.type ? <p className="text-[12px] font-medium text-destructive">{errors.type}</p> : null}
      </FormSection>

      <FormSection title="Details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title" htmlFor="title" error={errors.title} className="sm:col-span-2">
            <Input id="title" value={v.title} onChange={(e) => set("title", e.target.value)} maxLength={140} placeholder="e.g. Emerging Calligraphers Grant 2027" className="h-11 text-base" aria-invalid={!!errors.title} />
          </Field>
          <Field label="Organisation" htmlFor="organization" error={errors.organization}>
            <Input id="organization" value={v.organization} onChange={(e) => set("organization", e.target.value)} maxLength={100} placeholder="Who's offering it?" aria-invalid={!!errors.organization} />
          </Field>
          <Field label="Deadline" htmlFor="deadline" optional error={errors.deadline} hint="Leave empty for rolling applications.">
            <Input id="deadline" type="date" value={v.deadline} onChange={(e) => set("deadline", e.target.value)} aria-invalid={!!errors.deadline} />
          </Field>
        </div>
        <Field label="Summary" htmlFor="summary" error={errors.summary} hint={`${v.summary.length}/300 — shown in listings.`}>
          <Input id="summary" value={v.summary} onChange={(e) => set("summary", e.target.value)} maxLength={300} aria-invalid={!!errors.summary} />
        </Field>
        <Field label="Full description" htmlFor="description" optional>
          <MarkdownEditor id="description" value={v.description} onChange={(d) => set("description", d)} rows={8} maxLength={20000} placeholder="What's offered, what's expected, timeline, selection process…" />
        </Field>
        <Field label="Eligibility" htmlFor="eligibility" optional hint="Who can apply? Age, location, experience, required materials.">
          <MarkdownEditor id="eligibility" value={v.eligibility} onChange={(d) => set("eligibility", d)} rows={4} maxLength={5000} placeholder={"- Open to…\n- You'll need…"} />
        </Field>
      </FormSection>

      <FormSection title="Logistics">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location" htmlFor="location" optional>
            <Input id="location" value={v.location} onChange={(e) => set("location", e.target.value)} maxLength={80} placeholder="City, country" />
          </Field>
          <label className="flex items-center justify-between gap-4 self-end rounded-md border p-3">
            <span>
              <span className="block text-sm font-medium">Open to remote applicants</span>
              <span className="block text-[12px] text-muted-foreground">Can people take part from anywhere?</span>
            </span>
            <Switch checked={v.isRemote} onCheckedChange={(isRemote) => set("isRemote", isRemote)} />
          </label>
          <Field label="Compensation / prize" htmlFor="compensation" optional>
            <Input id="compensation" value={v.compensation} onChange={(e) => set("compensation", e.target.value)} maxLength={80} placeholder="e.g. £5,000 grant · Paid · Full scholarship" />
          </Field>
          <Field label="Apply link" htmlFor="applyUrl" error={errors.applyUrl}>
            <Input id="applyUrl" value={v.applyUrl} onChange={(e) => set("applyUrl", e.target.value)} placeholder="https://" aria-invalid={!!errors.applyUrl} />
          </Field>
        </div>
        <Field label="Cover image" optional>
          <ImageUpload kind="cover" shape="wide" value={v.cover} onChange={(m) => set("cover", m)} label="Upload a cover" />
        </Field>
        <Field label="Tags" optional>
          <TagInput value={v.tags} onChange={(t) => set("tags", t)} prefix="#" normalize={(s) => normalizeTags(s)[0] ?? ""} />
        </Field>
      </FormSection>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-32 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {oppId ? "Save changes" : "Post opportunity"}
        </Button>
      </div>
    </form>
  );
}
