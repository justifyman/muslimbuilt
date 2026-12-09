"use client";

import { ArrowLeft, ArrowRight, Check, Loader2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { CommunityIcon } from "@/components/communities/community-icon";
import { Field } from "@/components/forms/field";
import { ImageUpload } from "@/components/forms/image-upload";
import { ChipSelect, TagInput } from "@/components/forms/tag-input";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Media } from "@/db/schema";
import { completeOnboarding } from "@/lib/actions/auth";
import { CREATIVE_FIELDS, SKILL_SUGGESTIONS } from "@/lib/constants";
import { cn, formatCount } from "@/lib/utils";

type Community = { id: string; name: string; description: string; iconUrl: string | null; color: string; category: string | null; memberCount: number; joined: boolean };
type Creator = { id: string; username: string; displayName: string; avatarUrl: string | null; headline: string; interests: string[]; followers: number };

const STEPS = ["About you", "Interests", "Communities", "People"] as const;

export function OnboardingFlow({
  initial,
  communities,
  creators,
  next = "/",
}: {
  next?: string;
  initial: { displayName: string; headline: string; bio: string; location: string; avatarUrl: string | null; interests: string[]; skills: string[] };
  communities: Community[];
  creators: Creator[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [avatar, setAvatar] = useState<Media | null>(initial.avatarUrl ? { url: initial.avatarUrl, width: 1, height: 1 } : null);
  const [headline, setHeadline] = useState(initial.headline);
  const [location, setLocation] = useState(initial.location);
  const [bio, setBio] = useState(initial.bio);
  const [interests, setInterests] = useState(initial.interests);
  const [skills, setSkills] = useState(initial.skills);
  const [joined, setJoined] = useState<Set<string>>(() => new Set(communities.filter((c) => c.joined).map((c) => c.id)));
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();

  // Rank communities and people by overlap with the chosen interests.
  const rankedCommunities = useMemo(
    () => [...communities].sort((a, b) => Number(interests.includes(b.category ?? "")) - Number(interests.includes(a.category ?? "")) || b.memberCount - a.memberCount),
    [communities, interests],
  );
  const rankedCreators = useMemo(
    () => [...creators].sort((a, b) => b.interests.filter((i) => interests.includes(i)).length - a.interests.filter((i) => interests.includes(i)).length || b.followers - a.followers),
    [creators, interests],
  );

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  function finish() {
    startTransition(async () => {
      const res = await completeOnboarding({
        headline,
        bio,
        location,
        avatarUrl: avatar?.url ?? null,
        interests,
        skills,
        communityIds: [...joined],
        followIds: [...following],
        next,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Welcome to muslimbuilt!");
      router.push(res.url ?? "/");
    });
  }

  return (
    <div className="grid gap-8">
      <ol className="flex items-center gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-md border text-[12px] font-semibold",
                i < step ? "border-primary bg-primary text-primary-foreground" : i === step ? "border-primary text-primary" : "text-muted-foreground",
              )}
              aria-current={i === step ? "step" : undefined}
            >
              {i < step ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={cn("hidden text-sm sm:block", i === step ? "font-medium" : "text-muted-foreground")}>{s}</span>
            {i < STEPS.length - 1 ? <span className={cn("h-px flex-1", i < step ? "bg-primary" : "bg-border")} /> : null}
          </li>
        ))}
      </ol>

      <div className="rounded-md border bg-card p-6 sm:p-8">
        {step === 0 ? (
          <div className="grid gap-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Assalamu alaykum, {initial.displayName.split(" ")[0]}.</h1>
              <p className="text-muted-foreground">Let&apos;s set up your profile so people know who you are.</p>
            </div>
            <div className="flex flex-col gap-5 sm:flex-row">
              <Field label="Photo" optional>
                <ImageUpload kind="avatar" shape="circle" value={avatar} onChange={setAvatar} label="Upload a photo" />
              </Field>
              <div className="grid flex-1 gap-4">
                <Field label="Headline" htmlFor="ob-headline" optional>
                  <Input id="ob-headline" value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={100} placeholder="e.g. Illustrator & animator" />
                </Field>
                <Field label="Location" htmlFor="ob-location" optional>
                  <Input id="ob-location" value={location} onChange={(e) => setLocation(e.target.value)} maxLength={80} placeholder="City, country" />
                </Field>
              </div>
            </div>
            <Field label="Short bio" htmlFor="ob-bio" optional>
              <Textarea id="ob-bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={1000} rows={3} placeholder="What do you make? What are you working on?" />
            </Field>
          </div>
        ) : step === 1 ? (
          <div className="grid gap-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">What are you into?</h1>
              <p className="text-muted-foreground">We&apos;ll use this to suggest communities, people and work.</p>
            </div>
            <Field label="Interests" hint={`${interests.length}/12 selected`}>
              <ChipSelect options={CREATIVE_FIELDS} value={interests} onChange={setInterests} max={12} />
            </Field>
            <Field label="Your skills" optional hint="What can you do? Helps people find you for collaborations.">
              <TagInput value={skills} onChange={setSkills} suggestions={SKILL_SUGGESTIONS} max={20} placeholder="e.g. Branding, then Enter" />
            </Field>
          </div>
        ) : step === 2 ? (
          <div className="grid gap-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Join a few communities</h1>
              <p className="text-muted-foreground">Their posts will show up in your home feed. You can leave any time.</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {rankedCommunities.map((c) => {
                const on = joined.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setJoined((s) => toggle(s, c.id))}
                    className={cn("flex items-start gap-3 rounded-md border p-3 text-left transition-all", on ? "border-primary bg-accent/50 ring-2 ring-primary/20" : "hover:bg-muted/50")}
                  >
                    <CommunityIcon community={c} className="size-10" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{c.name}</span>
                      <span className="line-clamp-2 block text-[12px] text-muted-foreground">{c.description}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{formatCount(c.memberCount)} members</span>
                    </span>
                    <span className={cn("grid size-6 shrink-0 place-items-center rounded-md border", on && "border-primary bg-primary text-primary-foreground")}>
                      {on ? <Check className="size-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Follow some creators</h1>
              <p className="text-muted-foreground">See their posts and new work as it&apos;s shared.</p>
            </div>
            {rankedCreators.length ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {rankedCreators.map((u) => {
                  const on = following.has(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFollowing((s) => toggle(s, u.id))}
                      className={cn("flex items-center gap-3 rounded-md border p-3 text-left transition-all", on ? "border-primary bg-accent/50 ring-2 ring-primary/20" : "hover:bg-muted/50")}
                    >
                      <UserAvatar user={u} className="size-11" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{u.displayName}</span>
                        <span className="block truncate text-[12px] text-muted-foreground">{u.headline || `@${u.username}`}</span>
                      </span>
                      <span className={cn("rounded-md border px-3 py-1 text-[12px] font-medium", on ? "border-primary bg-primary text-primary-foreground" : "")}>{on ? "Following" : "Follow"}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No suggestions yet — you&apos;re early!</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={pending}>
            <ArrowLeft /> Back
          </Button>
        ) : (
          <Button variant="ghost" onClick={finish} disabled={pending}>
            Skip for now
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button className="min-w-28 rounded-md" onClick={() => setStep(step + 1)}>
            Continue <ArrowRight />
          </Button>
        ) : (
          <Button className="min-w-32 rounded-md" onClick={finish} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Check />} Finish
          </Button>
        )}
      </div>
    </div>
  );
}
