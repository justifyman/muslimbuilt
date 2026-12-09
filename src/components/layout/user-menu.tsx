"use client";

import { Bookmark, LayoutGrid, LogOut, Settings, UserRound } from "@/components/icons";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/actions/auth";
import type { Viewer } from "@/lib/auth";
import { cn } from "@/lib/utils";

/** Your avatar: your pages and log out. `trigger` swaps the round avatar for something else (the side column's account row). */
export function UserMenu({ viewer, trigger, align = "end", className }: { viewer: Viewer; trigger?: React.ReactNode; align?: "start" | "end"; className?: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className={cn("shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} aria-label="Account menu">
        {trigger ?? <UserAvatar user={viewer} className="size-9" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} sideOffset={8} className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 px-3 py-2.5 font-normal">
          <UserAvatar user={viewer} className="size-10" />
          <span className="min-w-0 leading-5">
            <span className="block truncate text-[14px] font-semibold text-foreground">{viewer.displayName}</span>
            <span className="block truncate text-[13px] text-muted-foreground">@{viewer.username}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/u/${viewer.username}`}>
            <UserRound className="size-[18px]" /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/saved">
            <Bookmark className="size-[18px]" /> Saved
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/directory/mine">
            <LayoutGrid className="size-[18px]" /> Your listings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings className="size-[18px]" /> Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <form action={logout}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut className="size-[18px]" /> Log out
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
