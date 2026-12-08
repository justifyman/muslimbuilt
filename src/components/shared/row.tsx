import { ChevronRight } from "@/components/icons";
import { cn } from "@/lib/utils";

/** The name line at the top of a row: "who › where", then the time, with room for an action on the right. */
export function RowHeader({ who, where, when, action, className }: { who: React.ReactNode; where?: React.ReactNode; when?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("flex h-5 items-center gap-1.5 text-[15px] leading-5", className)}>
      <span className="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap">
        <span className="min-w-0 truncate font-semibold">{who}</span>
        {where ? (
          <>
            <ChevronRight className="size-2.5 shrink-0 text-faint" aria-hidden />
            <span className="min-w-0 truncate">{where}</span>
          </>
        ) : null}
        {when ? <span className="shrink-0 text-muted-foreground">{when}</span> : null}
      </span>
      {action ? <span className="relative z-10 ml-auto -mr-2 flex shrink-0 items-center">{action}</span> : null}
    </header>
  );
}

/** A quiet line of details under a row: small grey words with a little air between them. */
export function RowMeta({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground", className)}>{children}</div>;
}

/** The letter tile used for organisations without a logo. */
export function LetterTile({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-[10px] border bg-muted text-[15px] font-semibold text-foreground/70", className)} aria-hidden>
      {name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}
