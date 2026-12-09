import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * muslimbuilt's mark: a tower crane drawn in heavy, rounded strokes: the mast on its base, the jib
 * with its counterweight, the tie lines up to the peak, and the hook hanging from the trolley.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} aria-hidden>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 27.5V4.5" strokeWidth="3.2" />
        <path d="M3.5 9.5h25" strokeWidth="3.2" />
        <path d="M12 4.5 5.5 9.5M12 4.5l11 5" strokeWidth="1.9" />
        <path d="M23.5 9.5v8.2a2.1 2.1 0 1 1-4.2 0" strokeWidth="2.1" />
        <path d="M7.5 27.5h9" strokeWidth="3.2" />
      </g>
      <rect x="3.6" y="11.2" width="4.4" height="3.6" rx="1" fill="currentColor" />
    </svg>
  );
}

/** The logo as it appears next to the wordmark: just the black crane, nothing around it. */
export function LogoBadge({ className }: { className?: string }) {
  return <LogoMark className={cn("size-8 text-foreground", className)} />;
}

/** The wordmark: "muslimbuilt" in Plus Jakarta Sans, extra bold and set tight. */
export function Wordmark({ className }: { className?: string }) {
  return <span className={cn("wordmark text-[22px] leading-none text-foreground", className)}>muslimbuilt</span>;
}

export function Logo({ className, href = "/", wordmark = true }: { className?: string; href?: string; wordmark?: boolean }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      aria-label="muslimbuilt home"
    >
      <LogoBadge />
      {wordmark ? <Wordmark /> : null}
    </Link>
  );
}
