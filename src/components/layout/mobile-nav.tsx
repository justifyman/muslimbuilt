"use client";

import { LogOut, Menu, Search, Settings } from "@/components/icons";
import Link from "next/link";
import { useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { logout } from "@/lib/actions/auth";
import type { Viewer } from "@/lib/auth";
import { CreateMenu } from "./create-menu";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { SearchBox } from "./search-box";
import { ThemeToggle } from "./theme-toggle";

/** The phone menu: every section, plus theme and account links. */
export function MobileNav({ viewer, unread }: { viewer: Viewer | null; unread: number }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Open navigation">
          <Menu className="size-[18px]" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] gap-0 overflow-y-auto p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle asChild>
            {viewer ? (
              <Link href={`/u/${viewer.username}`} onClick={close} className="flex items-center gap-3 text-left">
                <UserAvatar user={viewer} className="size-10" />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-base font-semibold">{viewer.displayName}</span>
                  <span className="block truncate text-[15px] font-normal text-muted-foreground">@{viewer.username}</span>
                </span>
              </Link>
            ) : (
              <div onClick={close}>
                <Logo />
              </div>
            )}
          </SheetTitle>
        </SheetHeader>
        <div className="grid gap-4 p-3">
          <NavLinks viewer={viewer ? { username: viewer.username } : null} unread={unread} onNavigate={close} />
          <CreateMenu />
          <div className="grid gap-1 border-t pt-3">
            <div className="flex items-center justify-between px-3 py-1.5 text-[15px] text-muted-foreground">
              Theme <ThemeToggle />
            </div>
            {viewer ? (
              <>
                <Link href="/settings/profile" onClick={close} className="flex h-11 items-center gap-3 rounded-md px-3 text-[15px] hover:bg-muted">
                  <Settings className="size-[18px]" /> Settings
                </Link>
                <form action={logout}>
                  <button type="submit" className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-[15px] hover:bg-muted">
                    <LogOut className="size-[18px]" /> Log out
                  </button>
                </form>
              </>
            ) : (
              <div className="grid gap-2 px-1 pt-1">
                <Button asChild size="lg">
                  <Link href="/signup" onClick={close}>Create account</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/login" onClick={close}>Log in</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function MobileSearch({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Search" className={className}>
          <Search className="size-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="top" className="p-4 pt-12">
        <SheetHeader className="sr-only">
          <SheetTitle>Search</SheetTitle>
        </SheetHeader>
        <SearchBox autoFocus onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
