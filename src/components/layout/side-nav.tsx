"use client";

import { Check, Plus, Settings, Users } from "@/components/icons";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import type { Viewer } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { FEED_ITEMS, isActive, PRIMARY_ITEMS } from "./nav-config";

/** Everything that can be made, for the "New post" menus. */
export const CREATE_ITEMS = [
  { href: "/submit", label: "Post", hint: "Start a conversation in the forum" },
  { href: "/projects/new", label: "Project", hint: "Share something you're building" },
  { href: "/gallery/new", label: "Work", hint: "Add a piece to the gallery" },
  { href: "/directory/submit", label: "Listing", hint: "Put yourself or your studio in the directory" },
  { href: "/opportunities/new", label: "Opportunity", hint: "A grant, job, prize or open call" },
  { href: "/collaborations/new", label: "Collaboration", hint: "Find a co-founder or collaborator" },
] as const;

/* The labelled sidebar shows from the `nav` breakpoint (1140px); below that it's a 76px icon rail.
   Class names are written out in full so Tailwind can see them. */

const ROW =
  "flex h-8 w-full items-center justify-center gap-2.5 rounded-[10px] text-[16px] leading-5 text-foreground outline-none transition-colors hover:bg-nav-hover focus-visible:bg-nav-hover nav:justify-start nav:pl-2 nav:pr-2";

/** Threads' two-line menu glyph. */
function MenuGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 10" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
      <path d="M1 1.5h12M1 8.5h8" />
    </svg>
  );
}

function NavRow({
  href,
  label,
  icon: I,
  active,
  badge,
}: {
  href: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      title={label}
      className={cn(ROW, active && "bg-sidebar-accent font-semibold hover:bg-sidebar-accent", !I && "max-nav:hidden nav:pl-[8.5px]")}
    >
      {I ? (
        <span className="relative grid size-5 shrink-0 place-items-center">
          <I className="size-[18px]" />
          {badge ? <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-destructive ring-2 ring-background" aria-label={`${badge} unread`} /> : null}
        </span>
      ) : null}
      <span className="hidden truncate nav:inline">{label}</span>
    </Link>
  );
}

function MoreMenu({ viewer, className }: { viewer: Viewer | null; className?: string }) {
  const { theme, setTheme } = useTheme();
  const item = "gap-3 rounded-xl px-3 py-2 text-[15px]";
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label="More"
        className={cn("grid size-8 place-items-center rounded-[10px] text-foreground transition-colors hover:bg-nav-hover", className)}
      >
        <MenuGlyph className="h-2.5 w-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-64 rounded-2xl p-1.5">
        <DropdownMenuLabel className="px-3 text-[13px] font-normal text-muted-foreground">Appearance</DropdownMenuLabel>
        {(["light", "dark", "system"] as const).map((t) => (
          <DropdownMenuItem key={t} onSelect={() => setTheme(t)} className={cn(item, "justify-between capitalize")}>
            {t === "system" ? "Auto" : t}
            {theme === t ? <Check className="size-3.5" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className={item}>
          <Link href="/communities">
            <Users className="size-4" /> Communities
          </Link>
        </DropdownMenuItem>
        {viewer ? (
          <>
            <DropdownMenuItem asChild className={item}>
              <Link href="/directory/mine">Your listings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={item}>
              <Link href="/settings">
                <Settings className="size-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <form action={logout}>
              <DropdownMenuItem asChild className={cn(item, "text-destructive")}>
                <button type="submit" className="w-full">
                  Log out
                </button>
              </DropdownMenuItem>
            </form>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** "+ New post": a menu of everything that can be made. Exported for the column header's icon too. */
export function CreateMenu({ trigger, side = "top", align = "start" }: { trigger: React.ReactNode; side?: "top" | "bottom" | "right"; align?: "start" | "end" }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={align} sideOffset={8} className="w-72 rounded-2xl p-1.5">
        {CREATE_ITEMS.map((c) => (
          <DropdownMenuItem key={c.href} asChild className="flex-col items-start gap-0 rounded-xl px-3 py-2">
            <Link href={c.href}>
              <span className="text-[15px] font-semibold">{c.label}</span>
              <span className="text-[13px] text-muted-foreground">{c.hint}</span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The left sidebar, measured from Threads: the wordmark with the menu beside it, five primary
 * links, "Other feeds", and the new-post pill pinned 32px from the bottom.
 */
export function SideNav({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  const pathname = usePathname();
  const following = useSearchParams().get("tab") === "following";
  const onHome = pathname === "/";
  const pill =
    "flex size-10 items-center justify-center gap-2 rounded-full bg-primary text-[16px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 nav:h-10 nav:w-[212px]";

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col px-[18px] pt-[19px] pb-8 md:flex nav:w-[250px] nav:px-[15px]">
      <div className="flex h-9 items-center justify-center nav:justify-between">
        <Logo className="nav:pl-[5px]" wordmark="wide" />
        <MoreMenu viewer={viewer} className="hidden nav:grid" />
      </div>

      <nav aria-label="Main" className="mt-[30px] min-h-0 flex-1 overflow-y-auto scrollbar-none">
        <ul>
          {PRIMARY_ITEMS.map((item) => {
            const href = item.key === "profile" ? (viewer ? `/u/${viewer.username}` : "/login") : item.href;
            const active =
              item.href === "/" ? onHome && !following : item.key === "profile" ? !!viewer && pathname.startsWith(`/u/${viewer.username}`) : isActive(pathname, item);
            const Icon = active ? item.activeIcon : item.icon;
            return (
              <li key={item.label}>
                <NavRow href={href} label={item.label} icon={Icon} active={active} badge={item.key === "notifications" ? unread : undefined} />
              </li>
            );
          })}
        </ul>

        <div className="mt-8 hidden h-5 items-center justify-between pr-[10px] pl-[8.5px] text-[13px] text-muted-foreground nav:flex">
          <span>Other feeds</span>
        </div>
        <ul className="mt-5 border-t pt-5 nav:mt-1.5 nav:border-0 nav:pt-0">
          {FEED_ITEMS.map((item) => {
            const active = item.href === "/?tab=following" ? onHome && following : isActive(pathname, item);
            const Icon = item.icon ? (active ? item.activeIcon : item.icon) : undefined;
            return (
              <li key={item.label}>
                <NavRow href={item.href} label={item.label} icon={Icon} active={active} />
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-4 flex justify-center nav:justify-start nav:pl-1">
        {viewer ? (
          <CreateMenu
            trigger={
              <button type="button" className={pill} aria-label="New post">
                <Plus className="size-4" />
                <span className="hidden nav:inline">New post</span>
              </button>
            }
          />
        ) : (
          <Link href="/login" className={pill}>
            <span className="hidden nav:inline">Log in</span>
            <Plus className="size-4 nav:hidden" />
          </Link>
        )}
      </div>
      <MoreMenu viewer={viewer} className="mx-auto mt-3 nav:hidden" />
    </aside>
  );
}
