import { cn } from "@/lib/utils";

/**
 * A page's opening line inside the centre column. The column header already names the
 * section, so on a section's own page the title is for screen readers only; inner pages
 * (a form, a sub-page) show theirs.
 */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  parent,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
  /** The section above this page. Its presence marks an inner page. */
  parent?: { label: string; href: string };
  className?: string;
}) {
  const inner = !!(eyebrow || parent);
  return (
    <div className={cn("-mx-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-6 py-4", className)}>
      <div className="min-w-0 flex-1">
        <h1 className={inner ? "text-[22px] leading-7 font-bold tracking-[-0.01em]" : "sr-only"}>{title}</h1>
        {description ? <p className={cn("max-w-md text-[15px] leading-5 text-muted-foreground", inner && "mt-1")}>{description}</p> : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2 [&_[data-slot=button]]:h-9 [&_[data-slot=button]]:rounded-[10px] [&_[data-slot=button]]:px-4 [&_[data-slot=button]]:text-[15px]">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
