"use client";

import { Loader2, UserPlus, X } from "@/components/icons";
import { useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Input } from "@/components/ui/input";

export type Contributor = { username: string; displayName: string; avatarUrl: string | null; role: string };
type Person = { id: string; username: string; displayName: string; avatarUrl: string | null; headline?: string };

/** Pick muslimbuilt members (searching as you type) and give each a role. */
export function ContributorsInput({
  value,
  onChange,
  excludeUsername,
  max = 20,
}: {
  value: Contributor[];
  onChange: (v: Contributor[]) => void;
  excludeUsername?: string;
  max?: number;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim().replace(/^@/, "");
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = (await res.json()) as { people?: Person[] } | null;
        setResults(data?.people ?? []);
        setOpen(true);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const taken = new Set([...value.map((v) => v.username), excludeUsername]);
  const options = q.trim().length >= 2 ? results.filter((r) => !taken.has(r.username)) : [];

  function add(p: Person) {
    if (value.length >= max) return;
    onChange([...value, { username: p.username, displayName: p.displayName, avatarUrl: p.avatarUrl, role: "" }]);
    setQ("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div className="grid gap-2">
      {value.map((c, i) => (
        <div key={c.username} className="flex items-center gap-3 rounded-md border bg-background p-2 pl-3">
          <UserAvatar user={c} className="size-8" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{c.displayName}</span>
            <span className="block truncate text-[12px] text-muted-foreground">@{c.username}</span>
          </span>
          <Input
            value={c.role}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))}
            placeholder="Role, e.g. Illustration"
            maxLength={40}
            className="h-8 w-44 sm:w-56"
            aria-label={`Role for ${c.displayName}`}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, j) => j !== i))}
            className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={`Remove ${c.displayName}`}
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
      {value.length < max ? (
        <div ref={box} className="relative">
          <UserPlus className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => options.length && setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (options[0]) add(options[0]);
              }
              if (e.key === "Escape") setOpen(false);
            }}
            placeholder="Add a collaborator by name or @username"
            className="pl-9"
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
          />
          {loading ? <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" /> : null}
          {open && q.trim().length >= 2 ? (
            <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-md border bg-popover p-1 shadow-lg" role="listbox">
              {options.length ? (
                options.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => add(p)}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-muted"
                  >
                    <UserAvatar user={p} className="size-7" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{p.displayName}</span>
                      <span className="block truncate text-[12px] text-muted-foreground">@{p.username}</span>
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-muted-foreground">{loading ? "Searching…" : "No members found."}</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
