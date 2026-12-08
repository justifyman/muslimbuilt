import Link from "next/link";
import { cn } from "@/lib/utils";

/** The one filter-pill style used across the app: outlined, filled black when picked. */
export function chip(on: boolean) {
  return cn(
    "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[14px] whitespace-nowrap transition-colors",
    on ? "border-foreground bg-foreground font-medium text-background" : "border-input bg-card text-foreground hover:bg-accent",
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
    // Sort order: plain words, the chosen one darker.
    return (
      <nav className={cn("flex shrink-0 items-center gap-3.5", className)} aria-label="Sort">
        {tabs.map((t) => {
          const on = t.value === active;
          const Icon = t.icon;
          return (
            <Link
              key={t.value}
              href={t.href}
              scroll={false}
              aria-current={on ? "page" : undefined}
              className={cn("flex items-center gap-1.5 text-[14px] whitespace-nowrap transition-colors", on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}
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
  // Full-width tabs, the active one in black with a hairline under it.
  return (
    <nav className={cn("-mx-6 flex border-b", className)} aria-label="Tabs">
      {tabs.map((t) => {
        const on = t.value === active;
        return (
          <Link
            key={t.value}
            href={t.href}
            scroll={false}
            aria-current={on ? "page" : undefined}
            className={cn(
              "relative flex h-12 min-w-0 flex-1 items-center justify-center px-2 text-[15px] whitespace-nowrap transition-colors",
              on ? "font-semibold text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
