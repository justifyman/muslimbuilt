import Link from "next/link";
import { cn } from "@/lib/utils";

/** The one filter-chip style used across the app: Peerlist's outlined pill, inked in when picked. */
export function chip(on: boolean) {
  return cn(
    "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors",
    on ? "border-foreground bg-foreground text-background" : "border-edge bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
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
  // Peerlist's tabs: small uppercase labels, letter-spaced, the chosen one coral with a coral bar
  // under it (as its profile marks WORK).
  return (
    <nav className={cn(fill ? "flex" : "-mx-4 flex overflow-x-auto border-b scrollbar-none", className)} aria-label="Tabs">
      {tabs.map((t) => {
        const on = t.value === active;
        return (
          <Link
            key={t.value}
            href={t.href}
            scroll={false}
            aria-current={on ? "page" : undefined}
            className="flex h-12 min-w-fit flex-1 justify-center px-4 text-[12px] tracking-[0.06em] whitespace-nowrap uppercase transition-colors hover:bg-hover"
          >
            <span className={cn("relative flex items-center", on ? "font-semibold text-brand" : "font-medium text-muted-foreground")}>
              {t.label}
              <span className={cn("absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-brand transition-transform duration-300", on ? "scale-x-100" : "scale-x-0")} />
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
