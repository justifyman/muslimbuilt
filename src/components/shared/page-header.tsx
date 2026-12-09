import { ArrowLeft } from "@/components/icons";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * A page's header bar, drawn like Peerlist's: 64px tall on the same line as the right-hand
 * column's header, with the title (and a short line under it), the page's buttons on the right,
 * and on inner pages a square back button first. It stays put while the page scrolls under it.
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
  /** The section above this page. */
  parent?: { label: string; href: string };
  className?: string;
}) {
  return (
    <header className={cn("-mx-4 flex min-h-16 items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur-md lg:sticky lg:top-0 lg:z-30", className)}>
      {parent ? (
        <Link
          href={parent.href}
          aria-label={`Back to ${parent.label}`}
          title={parent.label}
          className="grid size-9 shrink-0 place-items-center rounded-lg border bg-background shadow-xs transition-[background-color,transform] hover:bg-hover active:scale-95"
        >
          <ArrowLeft className="size-[18px]" />
        </Link>
      ) : null}
      <div className="min-w-0 flex-1">
        {eyebrow && !parent ? <div className="text-[12px] leading-4 font-medium text-muted-foreground">{eyebrow}</div> : null}
        <h1 className="truncate text-[18px] leading-6 font-semibold tracking-[-0.01em] text-foreground">{title}</h1>
        {description ? <p className="mt-0.5 line-clamp-2 max-w-2xl text-[13px] leading-[18px] text-muted-foreground max-sm:hidden">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div> : null}
    </header>
  );
}
