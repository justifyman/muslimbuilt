import type { Icon as LucideIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-4 py-14 text-center", className)}>
      {/* Peerlist's empty states: a little tile resting on a grey disc, a plain bold line, a kind line under it. */}
      <div className="mx-auto mb-5 grid size-20 place-items-center rounded-full bg-secondary">
        <div className="grid size-11 -rotate-6 place-items-center rounded-xl border bg-background text-muted-foreground shadow-sm">
          {Icon ? <Icon className="size-5" /> : <span className="block h-1.5 w-5 rounded-full bg-brand/70" />}
        </div>
      </div>
      <h3 className="text-[16px] leading-6 font-semibold text-foreground">{title}</h3>
      {description ? <p className="mx-auto mt-1 max-w-sm text-[14px] leading-5 text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center gap-2">{action}</div> : null}
    </div>
  );
}
