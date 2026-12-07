import type { ProjectStatus } from "@/db/schema";
import { PROJECT_STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ProjectStatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const meta = PROJECT_STATUS_META[status];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium", meta.className, className)}>
      <meta.icon className="size-3" />
      {meta.label}
    </span>
  );
}
