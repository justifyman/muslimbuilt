import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * bayin's mark: a magnifying glass drawn as one heavy, rounded stroke, with a glint in the lens
 * and a slight hook at the end of the handle, so it reads as a mark rather than a search icon.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="13.5" cy="13.5" r="8.6" strokeWidth="3.4" />
      <path d="M9.4 12.2a4.6 4.6 0 0 1 3.1-3.1" strokeWidth="2.4" />
      <path d="M19.9 19.9 25.6 25.6c.9.9 2.4.5 2.6-.8" strokeWidth="3.4" />
    </svg>
  );
}

/** The wordmark: a bold, slightly italic "bayin". */
export function Wordmark({ className }: { className?: string }) {
  return <span className={cn("font-heading text-[26px] leading-none font-bold tracking-[-0.045em] italic", className)}>bayin</span>;
}

export function Logo({ className, href = "/", wordmark = true }: { className?: string; href?: string; wordmark?: boolean | "xl" | "wide" }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 items-center gap-1 rounded-lg text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring", className)}
      aria-label="bayin home"
    >
      <LogoMark className="size-[26px]" />
      {wordmark ? <Wordmark className={wordmark === "xl" ? "hidden xl:inline" : wordmark === "wide" ? "hidden nav:inline" : undefined} /> : null}
    </Link>
  );
}
