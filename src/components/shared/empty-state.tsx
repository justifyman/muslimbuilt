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
    <div className={cn("rounded-md border border-dashed px-6 py-14 text-center", className)}>
      {Icon ? (
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </div>
      ) : null}
      <h3 className="text-lg font-bold">{title}</h3>
      {description ? <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center gap-2">{action}</div> : null}
    </div>
  );
}
