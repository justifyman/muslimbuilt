"use client";

import { BehanceIcon, DribbbleIcon, GithubIcon, InstagramIcon, LinkedinIcon, XBrandIcon as XIcon, YoutubeIcon } from "@/components/icons";
import { Input } from "@/components/ui/input";
import type { SocialLinks } from "@/db/schema";

const FIELDS = [
  { key: "instagram", label: "Instagram", icon: InstagramIcon, placeholder: "instagram.com/…" },
  { key: "twitter", label: "X / Twitter", icon: XIcon, placeholder: "x.com/…" },
  { key: "linkedin", label: "LinkedIn", icon: LinkedinIcon, placeholder: "linkedin.com/in/…" },
  { key: "behance", label: "Behance", icon: BehanceIcon, placeholder: "behance.net/…" },
  { key: "dribbble", label: "Dribbble", icon: DribbbleIcon, placeholder: "dribbble.com/…" },
  { key: "github", label: "GitHub", icon: GithubIcon, placeholder: "github.com/…" },
  { key: "youtube", label: "YouTube", icon: YoutubeIcon, placeholder: "youtube.com/@…" },
] as const;

export function SocialLinksInput({
  value,
  onChange,
  errors = {},
}: {
  value: SocialLinks;
  onChange: (v: SocialLinks) => void;
  errors?: Record<string, string>;
}) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {FIELDS.map((f) => {
        const err = errors[`links.${f.key}`];
        return (
          <label key={f.key} className="grid gap-1">
            <span className="relative">
              <f.icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={value[f.key] ?? ""}
                onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                aria-label={f.label}
                aria-invalid={!!err}
                className="pl-9"
              />
            </span>
            {err ? <span className="text-[12px] text-destructive">{err}</span> : null}
          </label>
        );
      })}
    </div>
  );
}
