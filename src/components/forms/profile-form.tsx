"use client";

import { Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Media, SocialLinks } from "@/db/schema";
import { changePassword, updateProfile } from "@/lib/actions/profile";
import { CREATIVE_FIELDS, SKILL_SUGGESTIONS } from "@/lib/constants";
import { Field, FormSection } from "./field";
import { ImageUpload } from "./image-upload";
import { SocialLinksInput } from "./social-links-input";
import { ChipSelect, TagInput } from "./tag-input";

export type ProfileFormValues = {
  displayName: string;
  username: string;
  headline: string;
  bio: string;
  location: string;
  avatar: Media | null;
  cover: Media | null;
  website: string;
  links: SocialLinks;
  skills: string[];
  interests: string[];
};


export function ProfileForm({ initial }: { initial: ProfileFormValues }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof ProfileFormValues>(k: K, value: ProfileFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateProfile({
        displayName: v.displayName,
        username: v.username,
        headline: v.headline,
        bio: v.bio,
        location: v.location,
        avatarUrl: v.avatar?.url ?? null,
        coverUrl: v.cover?.url ?? null,
        website: v.website,
        links: v.links,
        skills: v.skills,
        interests: v.interests,
      });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      setErrors({});
      toast.success("Profile saved");
      router.push(res.url!);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <FormSection title="Profile" description="How you appear across muslimbuilt.">
        <Field label="Cover image" optional hint="A wide image across the top of your profile.">
          <ImageUpload kind="cover" shape="wide" value={v.cover} onChange={(m) => set("cover", m)} label="Upload a cover" />
        </Field>
        <div className="flex flex-col gap-5 sm:flex-row">
          <Field label="Photo" optional>
            <ImageUpload kind="avatar" shape="circle" value={v.avatar} onChange={(m) => set("avatar", m)} label="Upload a photo" />
          </Field>
          <div className="grid flex-1 items-start gap-5 sm:grid-cols-2">
            <Field label="Name" htmlFor="displayName" error={errors.displayName}>
              <Input id="displayName" value={v.displayName} onChange={(e) => set("displayName", e.target.value)} maxLength={60} aria-invalid={!!errors.displayName} />
            </Field>
            <Field label="Username" htmlFor="username" error={errors.username} hint="Changing it changes your profile URL.">
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">@</span>
                <Input
                  id="username"
                  value={v.username}
                  onChange={(e) => set("username", e.target.value.toLowerCase())}
                  maxLength={24}
                  className="pl-7"
                  aria-invalid={!!errors.username}
                />
              </div>
            </Field>
            <Field label="Headline" htmlFor="headline" optional error={errors.headline} className="sm:col-span-2">
              <Input id="headline" value={v.headline} onChange={(e) => set("headline", e.target.value)} maxLength={100} placeholder="e.g. Calligrapher & type designer" />
            </Field>
          </div>
        </div>
        <Field label="Bio" htmlFor="bio" optional error={errors.bio} hint={`${v.bio.length}/1500`}>
          <Textarea id="bio" value={v.bio} onChange={(e) => set("bio", e.target.value)} maxLength={1500} rows={4} placeholder="What do you make? What are you working on? What are you looking for?" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location" htmlFor="location" optional>
            <Input id="location" value={v.location} onChange={(e) => set("location", e.target.value)} maxLength={80} placeholder="City, country" />
          </Field>
          <Field label="Website" htmlFor="website" optional error={errors.website}>
            <Input id="website" value={v.website} onChange={(e) => set("website", e.target.value)} placeholder="https://" aria-invalid={!!errors.website} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Skills & interests" description="Used to suggest communities, people and collaborations.">
        <Field label="Skills" optional hint="Up to 20.">
          <TagInput value={v.skills} onChange={(s) => set("skills", s)} suggestions={SKILL_SUGGESTIONS} max={20} placeholder="Add a skill and press Enter" />
        </Field>
        <Field label="Interests" optional hint="Pick up to 12.">
          <ChipSelect options={CREATIVE_FIELDS} value={v.interests} onChange={(i) => set("interests", i)} max={12} />
        </Field>
      </FormSection>

      <FormSection title="Links">
        <SocialLinksInput value={v.links} onChange={(l) => set("links", l)} errors={errors} />
      </FormSection>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-32 rounded-md" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null} Save profile
        </Button>
      </div>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [hasPw, setHasPw] = useState(hasPassword);
  const [v, setV] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (v.next !== v.confirm) {
          setErrors({ confirm: "Passwords don't match" });
          return;
        }
        startTransition(async () => {
          const res = await changePassword({ current: v.current, next: v.next });
          if (!res.ok) {
            setErrors(res.fieldErrors ?? {});
            toast.error(res.error);
            return;
          }
          setErrors({});
          setV({ current: "", next: "", confirm: "" });
          toast.success(hasPw ? "Password changed" : "Password set");
          setHasPw(true);
        });
      }}
    >
      <FormSection
        title="Password"
        description={hasPw ? undefined : "Your account has no password yet. Set one to log in with your email or username."}
      >
        <div className={hasPw ? "grid gap-5 sm:grid-cols-3" : "grid gap-5 sm:grid-cols-2"}>
          {hasPw ? (
            <Field label="Current password" htmlFor="pw-current" error={errors.current}>
              <Input id="pw-current" type="password" autoComplete="current-password" value={v.current} onChange={(e) => setV({ ...v, current: e.target.value })} />
            </Field>
          ) : null}
          <Field label="New password" htmlFor="pw-next" error={errors.next} hint="At least 8 characters.">
            <Input id="pw-next" type="password" autoComplete="new-password" value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} />
          </Field>
          <Field label="Confirm new password" htmlFor="pw-confirm" error={errors.confirm}>
            <Input id="pw-confirm" type="password" autoComplete="new-password" value={v.confirm} onChange={(e) => setV({ ...v, confirm: e.target.value })} />
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="outline" disabled={pending || (hasPw && !v.current) || !v.next}>
            {pending ? <Loader2 className="animate-spin" /> : null} {hasPw ? "Change password" : "Set password"}
          </Button>
        </div>
      </FormSection>
    </form>
  );
}
