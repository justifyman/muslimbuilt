"use client";

import { formatDate, timeAgo } from "@/lib/utils";

/** Relative timestamp ("3h ago") with the full date on hover. */
export function TimeAgo({ date, className }: { date: Date | string; className?: string }) {
  const d = typeof date === "string" ? new Date(date) : date;
  return (
    <time
      dateTime={d.toISOString()}
      title={formatDate(d, { dateStyle: "full", timeStyle: "short" })}
      className={className}
      suppressHydrationWarning
    >
      {timeAgo(d)}
    </time>
  );
}
