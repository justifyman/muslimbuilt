"use client";

import { ChevronDown } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { HEADER_ITEMS, isActive, MORE_ITEMS } from "./nav-config";

const LINK = "flex h-9 items-center rounded-md px-3 text-[15px] transition-colors hover:text-foreground";

function Links({ pathname }: { pathname: string | null }) {
  const moreActive = pathname !== null && MORE_ITEMS.some((i) => isActive(pathname, i));
  return (
    <nav aria-label="Main" className="hidden items-center lg:flex">
      {HEADER_ITEMS.map((item) => {
        const on = pathname !== null && isActive(pathname, item);
        return (
          <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined} className={cn(LINK, on ? "font-semibold text-foreground" : "text-muted-foreground")}>
            {item.label}
          </Link>
        );
      })}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger className={cn(LINK, "gap-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", moreActive ? "font-semibold text-foreground" : "text-muted-foreground")}>
          More <ChevronDown className="size-3" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56 p-1.5">
          {MORE_ITEMS.map((item) => (
            <DropdownMenuItem key={item.href} asChild className="gap-3 py-2">
              <Link href={item.href}>
                <item.icon className="size-4 text-muted-foreground" />
                {item.label}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

/** Without an active state: the static-shell fallback while the URL is read. */
export function HeaderNavStatic() {
  return <Links pathname={null} />;
}

export function HeaderNav() {
  return <Links pathname={usePathname()} />;
}
