import Link from "next/link";
import { cn } from "@/lib/utils";

/** The wordmark: "bayin" set bold, with a blue dot after it. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline text-[1.65rem] leading-none font-extrabold tracking-[-0.045em]", className)}>
      bayin
      <span aria-hidden className="ml-[0.06em] inline-block size-[0.26em] rounded-full bg-brand" />
    </span>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex shrink-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)} aria-label="bayin home">
      <Wordmark />
    </Link>
  );
}
