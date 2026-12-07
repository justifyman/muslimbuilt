import Link from "next/link";
import { cn } from "@/lib/utils";

export function TagList({ tags, className, max }: { tags: string[]; className?: string; max?: number }) {
  if (!tags.length) return null;
  const shown = max ? tags.slice(0, max) : tags;
  return (
    <div className={cn("flex flex-wrap gap-x-2.5 gap-y-1", className)}>
      {shown.map((t) => (
        <Link
          key={t}
          href={`/search?q=${encodeURIComponent(`#${t}`)}`}
          className="relative z-10 text-[15px] text-primary hover:underline"
        >
          #{t}
        </Link>
      ))}
    </div>
  );
}
