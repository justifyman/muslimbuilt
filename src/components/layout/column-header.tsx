"use client";

import { ArrowLeft, Check, SquarePlusOutline } from "@/components/icons";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { columnTitle } from "./nav-config";
import { CreateMenu } from "./side-nav";

const CIRCLE =
  "grid size-[26px] place-items-center rounded-full border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-transform hover:scale-105 active:scale-95";
const ICON_BTN = "grid size-[19px] place-items-center text-foreground transition-opacity hover:opacity-70";

/** Threads' "more" glyph: three dots in a circle. */
function DotsCircle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden>
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="6" cy="10" r="1.25" fill="currentColor" />
      <circle cx="10" cy="10" r="1.25" fill="currentColor" />
      <circle cx="14" cy="10" r="1.25" fill="currentColor" />
    </svg>
  );
}

/** The title above the centre column, with a back button on inner pages and Home's two icons on the right. */
export function ColumnHeader() {
  const pathname = usePathname();
  const tab = useSearchParams().get("tab");
  const { title, back } = columnTitle(pathname, tab);
  return <ColumnHeaderView title={title} back={back} home={pathname === "/"} following={tab === "following"} />;
}

export function ColumnHeaderView({ title, back, home, following }: { title: string; back?: string; home?: boolean; following?: boolean }) {
  return (
    <div className="sticky top-0 z-20 flex h-[72px] items-center gap-3 bg-background/85 px-6 backdrop-blur-md max-md:hidden">
      {back ? (
        <Link href={back} aria-label="Back" className={CIRCLE}>
          <ArrowLeft className="size-3" />
        </Link>
      ) : null}
      <h2 className="-translate-y-0.5 text-[20px] leading-6 font-semibold tracking-[-0.012em]">{title}</h2>
      {home ? (
        <div className="ml-auto flex items-center gap-[21px]">
          <CreateMenu
            side="bottom"
            align="end"
            trigger={
              <button type="button" aria-label="New post" className={ICON_BTN}>
                <SquarePlusOutline className="size-[19px]" />
              </button>
            }
          />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger aria-label="Feed options" className={ICON_BTN}>
              <DotsCircle className="size-[19px]" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10} className="w-56 rounded-2xl p-1.5 text-[15px]">
              {[
                { href: "/", label: "For you", on: !following },
                { href: "/?tab=following", label: "Following", on: !!following },
              ].map((f) => (
                <DropdownMenuItem key={f.href} asChild className="justify-between rounded-xl px-3 py-2.5 font-semibold">
                  <Link href={f.href}>
                    {f.label}
                    {f.on ? <Check className="size-3.5" /> : null}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
    </div>
  );
}
