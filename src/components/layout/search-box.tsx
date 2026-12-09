"use client";

import { Search, X } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { Suggestions } from "@/lib/queries/search";
import { cn } from "@/lib/utils";

type Row = { key: string; href: string; group: string; title: string; subtitle?: string; image?: string | null; color?: string; round?: boolean };

function toRows(s: Suggestions | null): Row[] {
  if (!s) return [];
  return [
    ...s.people.map((p) => ({ key: `u${p.id}`, href: `/u/${p.username}`, group: "People", title: p.displayName, subtitle: `@${p.username}`, image: p.avatarUrl, round: true })),
    ...s.communities.map((c) => ({ key: `c${c.slug}`, href: `/c/${c.slug}`, group: "Communities", title: c.name, subtitle: `c/${c.slug}`, image: c.iconUrl, color: c.color, round: true })),
    ...s.listings.map((l) => ({ key: `l${l.slug}`, href: `/directory/${l.slug}`, group: "Directory", title: l.name, subtitle: l.tagline, image: l.logoUrl })),
    ...s.projects.map((p) => ({ key: `p${p.slug}`, href: `/projects/${p.slug}`, group: "Projects", title: p.title, image: p.cover?.thumbUrl ?? p.cover?.url })),
    ...s.gallery.map((g) => ({ key: `g${g.id}`, href: `/gallery/${g.id}`, group: "Gallery", title: g.title, image: g.media.type === "video" ? null : (g.media.thumbUrl ?? g.media.url), color: g.media.color })),
    ...s.opportunities.map((o) => ({ key: `o${o.slug}`, href: `/opportunities/${o.slug}`, group: "Opportunities", title: o.title, subtitle: o.organization })),
  ];
}

export function SearchBox({
  className,
  autoFocus,
  onNavigate,
  compact = false,
}: {
  className?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
  /** The slim version in the top bar. */
  compact?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  // Results are tagged with the term they answer, so stale or too-short queries show nothing.
  const [result, setResult] = useState<{ term: string; data: Suggestions } | null>(null);
  const currentTerm = q.trim();
  const data = result && result.term === currentTerm && currentTerm.length >= 2 && !currentTerm.startsWith("#") ? result.data : null;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2 || term.startsWith("#")) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        setResult({ term, data: await res.json() });
        setActive(-1);
      } catch {
        // aborted or offline
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      // ⌘K / Ctrl+K from anywhere, as on Peerlist; "/" too, when you aren't typing somewhere.
      const typing = ["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const rows = toRows(data);
  const term = q.trim();

  function go(href: string) {
    setOpen(false);
    input.current?.blur();
    onNavigate?.();
    router.push(href);
  }

  return (
    <div ref={wrapper} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && rows[active]) go(rows[active].href);
          else if (term) go(`/search?q=${encodeURIComponent(term)}`);
        }}
      >
        <Search className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground", compact ? "left-3 size-4" : "left-4 size-4")} />
        <input
          ref={input}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(rows.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(-1, a - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
              input.current?.blur();
            }
          }}
          placeholder={compact ? "Search muslimbuilt" : "Search creators, work, studios, #tags…"}
          aria-label="Search muslimbuilt"
          aria-expanded={open && term.length >= 2}
          aria-controls={listId}
          role="combobox"
          className={cn(
            "w-full border transition-colors outline-none placeholder:text-muted-foreground focus:border-foreground/40 focus:bg-background",
            compact ? "h-9 rounded-lg border-input bg-background pr-12 pl-9 text-[13px] shadow-xs placeholder:text-faint" : "h-11 rounded-lg border-input bg-background pr-10 pl-11 text-[14px] shadow-xs placeholder:text-faint",
          )}
        />
        {q ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              input.current?.focus();
            }}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <kbd className={cn("pointer-events-none absolute top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground md:flex", compact ? "right-2" : "right-3")}>
            ⌘K
          </kbd>
        )}
      </form>

      {open && term.length >= 2 ? (
        <div
          id={listId}
          role="listbox"
          className={cn(
            "absolute z-50 max-h-[70vh] overflow-y-auto rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-lg",
            compact ? "top-12 right-0 left-0 min-w-[340px]" : "inset-x-0 top-[52px]",
          )}
        >
          {term.startsWith("#") ? null : loading && !rows.length ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">Searching…</p>
          ) : !rows.length && data ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">No quick matches.</p>
          ) : null}
          {rows.map((r, i) => {
            const header = r.group !== rows[i - 1]?.group ? r.group : null;
            return (
              <div key={r.key}>
                {header ? <div className="px-3 pt-2 pb-1 text-[12px] font-semibold text-muted-foreground">{header}</div> : null}
                <Link
                  href={r.href}
                  role="option"
                  aria-selected={i === active}
                  onClick={(e) => {
                    e.preventDefault();
                    go(r.href);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn("flex items-center gap-3 rounded-md px-3 py-2", i === active && "bg-muted")}
                >
                  <span
                    className={cn("grid size-9 shrink-0 place-items-center overflow-hidden bg-muted text-[12px] font-semibold", r.round ? "rounded-full" : "rounded-md")}
                    style={{ backgroundColor: r.image ? r.color : r.color ? `${r.color}22` : undefined, color: r.color }}
                  >
                    {r.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.image} alt="" className="size-full object-cover" />
                    ) : (
                      r.title.slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold">{r.title}</span>
                    {r.subtitle ? <span className="block truncate text-[12px] text-muted-foreground">{r.subtitle}</span> : null}
                  </span>
                </Link>
              </div>
            );
          })}
          <Link
            href={`/search?q=${encodeURIComponent(term)}`}
            onClick={(e) => {
              e.preventDefault();
              go(`/search?q=${encodeURIComponent(term)}`);
            }}
            className="mt-1 flex items-center gap-2 rounded-md border-t px-3 py-3 text-[14px] font-medium hover:bg-muted"
          >
            <Search className="size-4" /> Search everything for “{term}”
          </Link>
        </div>
      ) : null}
    </div>
  );
}
