import Link from "next/link";
import { cn } from "@/lib/utils";

/** The one filter-chip style used across the app. */
export function chip(on: boolean) {
  return cn(
    "flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium whitespace-nowrap transition-colors",
    on ? "border-foreground bg-foreground text-background" : "bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground",
  );
}

/** URL-driven tab bar (each tab is a link, so it works without JS and is shareable). */
export function TabsNav({
  tabs,
  active,
  className,
  size = "default",
  fill = false,
}: {
  tabs: { value: string; label: React.ReactNode; href: string; icon?: React.ComponentType<{ className?: string }> }[];
  active: string;
  className?: string;
  size?: "default" | "sm";
  /** Equal-width tabs, with the bar only under the label. */
  fill?: boolean;
}) {
  if (size === "sm") {
    // Filter chips.
    return (
      <nav className={cn("flex gap-2 overflow-x-auto scrollbar-none", className)} aria-label="Tabs">
        {tabs.map((t) => {
          const on = t.value === active;
          const Icon = t.icon;
          return (
            <Link
              key={t.value}
              href={t.href}
              scroll={false}
              aria-current={on ? "page" : undefined}
              className={chip(on)}
            >
              {Icon ? <Icon className="size-3.5" /> : null}
              {t.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  if (fill) {
    return (
      <nav className={cn("flex", className)} aria-label="Tabs">
        {tabs.map((t) => {
          const on = t.value === active;
          return (
            <Link
              key={t.value}
              href={t.href}
              scroll={false}
              aria-current={on ? "page" : undefined}
              className="flex h-11 flex-1 justify-center text-[15px] transition-colors hover:text-foreground"
            >
              <span
                className={cn(
                  "relative flex items-center",
                  on ? "font-semibold text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground" : "text-muted-foreground",
                )}
              >
                {t.label}
              </span>
            </Link>
          );
        })}
      </nav>
    );
  }
  // Underlined tabs: the active one is darker, with a thin bar under it.
  return (
    <nav className={cn("flex overflow-x-auto border-b scrollbar-none", className)} aria-label="Tabs">
      {tabs.map((t) => {
        const on = t.value === active;
        return (
          <Link
            key={t.value}
            href={t.href}
            scroll={false}
            aria-current={on ? "page" : undefined}
            className={cn(
              "relative flex h-11 shrink-0 items-center px-3 text-[15px] whitespace-nowrap transition-colors first:pl-0 hover:text-foreground",
              on ? "font-semibold text-foreground after:absolute after:right-3 after:bottom-[-1px] after:left-3 after:h-0.5 after:bg-foreground first:after:left-0" : "text-muted-foreground",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
