import { BadgeCheck } from "@/components/icons";
import { cn } from "@/lib/utils";

const PILL = "inline-flex h-5 w-fit shrink-0 items-center gap-1 rounded-full border px-2 font-body text-[10px] font-semibold tracking-[0.08em] uppercase";

/** Gold pill for featured things. */
export function FeaturedPill({ className, label = "Featured" }: { className?: string; label?: string }) {
  return (
    <span className={cn(PILL, "border-gold/45 bg-gold-soft text-[color-mix(in_oklch,var(--brand)_55%,var(--foreground))]", className)}>
      <BadgeCheck className="size-3" /> {label}
    </span>
  );
}

/** Green outline pill for anything posted in the last week. */
export function NewPill({ className }: { className?: string }) {
  return <span className={cn(PILL, "border-emerald-500/40 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400", className)}>New</span>;
}

export function isNew(date: Date | string, days = 7) {
  return Date.now() - new Date(date).getTime() < days * 86_400_000;
}

/** A small pencilled tag chip. */
export function TagChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-sm border bg-card px-1.5 font-body text-[11px] text-muted-foreground", className)}>
      {children}
    </span>
  );
}
