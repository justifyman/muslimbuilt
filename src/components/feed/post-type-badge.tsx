import type { PostType } from "@/db/schema";
import { POST_TYPE_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function PostTypeBadge({ type, className }: { type: PostType; className?: string }) {
  const meta = POST_TYPE_META[type];
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[13px] font-medium", meta.className, className)}>
      <Icon className="size-3" />
      {meta.label}
    </span>
  );
}
