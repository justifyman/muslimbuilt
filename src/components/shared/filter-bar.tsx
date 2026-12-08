import Link from "next/link";
import { cn } from "@/lib/utils";

/** The filters under a page's opening line: a search field and sort, then a row of pills. */
export function FilterBar({ children, search, sort, label = "Filters" }: { children?: React.ReactNode; search?: React.ReactNode; sort?: React.ReactNode; label?: string }) {
  return (
    <div className="-mx-6 border-b px-6 py-3">
      {search || sort ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {search}
          {sort ? <div className="ml-auto">{sort}</div> : null}
        </div>
      ) : null}
      {children ? (
        <nav
          className={cn(
            "-mx-6 flex min-w-0 gap-2 overflow-x-auto px-6 scrollbar-none [mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-2.5rem),transparent)]",
            (search || sort) && "mt-3",
          )}
          aria-label={label}
        >
          {children}
        </nav>
      ) : null}
    </div>
  );
}

export function ChipDivider() {
  return <span aria-hidden className="mx-0.5 my-auto h-5 w-px shrink-0 bg-border" />;
}

/** "Results for …  · Clear" under the filters. */
export function ResultsNote({ children, clearHref }: { children: React.ReactNode; clearHref: string }) {
  return (
    <p className="-mx-6 border-b px-6 py-2.5 text-[14px] text-muted-foreground">
      {children} ·{" "}
      <Link href={clearHref} className="text-foreground hover:underline">
        Clear
      </Link>
    </p>
  );
}
