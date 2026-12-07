"use client";

import { Link2, Plus, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LinkItem } from "@/db/schema";

/** Labelled links (e.g. "Live site", "Case study", "GitHub"). */
export function LinksInput({ value, onChange, max = 8, error }: { value: LinkItem[]; onChange: (v: LinkItem[]) => void; max?: number; error?: string }) {
  const update = (i: number, patch: Partial<LinkItem>) => onChange(value.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <div className="grid gap-2">
      {value.map((l, i) => (
        <div key={i} className="flex gap-2">
          <Input value={l.label} onChange={(e) => update(i, { label: e.target.value })} placeholder="Label" maxLength={40} className="w-36 shrink-0" aria-label="Link label" />
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={l.url} onChange={(e) => update(i, { url: e.target.value })} placeholder="https://" className="pl-9" aria-label="Link URL" />
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove link">
            <X />
          </Button>
        </div>
      ))}
      {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
      {value.length < max ? (
        <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => onChange([...value, { label: "", url: "" }])}>
          <Plus /> Add link
        </Button>
      ) : null}
    </div>
  );
}
