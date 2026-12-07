"use client";

import { X } from "@/components/icons";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/** Chip-style list input. Enter or comma adds; Backspace on empty removes the last. */
export function TagInput({
  value,
  onChange,
  placeholder = "Add a tag and press Enter",
  suggestions = [],
  max = 8,
  prefix = "",
  normalize = (s) => s.trim(),
  id,
  invalid,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  suggestions?: readonly string[];
  max?: number;
  prefix?: string;
  normalize?: (s: string) => string;
  id?: string;
  invalid?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const listId = useId();

  function add(raw: string) {
    const v = normalize(raw);
    if (!v || value.includes(v) || value.length >= max) return;
    onChange([...value, v]);
    setDraft("");
  }

  const remaining = suggestions.filter((s) => !value.includes(normalize(s))).slice(0, 12);

  return (
    <div className="grid gap-2">
      <div
        className={cn(
          "flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-2 py-1.5 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          invalid && "border-destructive",
        )}
      >
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[13px] font-medium text-accent-foreground">
            {prefix}
            {t}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          list={suggestions.length ? listId : undefined}
          value={draft}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) add(v.slice(0, -1));
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => draft && add(draft)}
          placeholder={value.length >= max ? `Maximum of ${max}` : value.length ? "" : placeholder}
          disabled={value.length >= max}
          className="min-w-32 flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted-foreground"
        />
      </div>
      {remaining.length ? (
        <div className="flex flex-wrap gap-1.5">
          {remaining.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="rounded-md border px-2 py-0.5 text-[13px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              + {s}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Toggleable chips for picking from a fixed list. */
export function ChipSelect({
  options,
  value,
  onChange,
  max,
}: {
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => {
              if (on) onChange(value.filter((x) => x !== o));
              else if (!max || value.length < max) onChange([...value, o]);
            }}
            className={cn(
              "rounded-md border px-3 py-1.5 text-sm transition-all",
              on
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "bg-card hover:border-primary/40 hover:bg-accent/50",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
