"use client";

import { Plus } from "@/components/icons";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { CREATE_ITEMS } from "./nav-config";

/**
 * Everything you can make, laid out like Peerlist's ⌘K menu: each action's icon, its name, and a
 * line about it. `children` replaces the default "Create" button.
 */
export function CreateMenu({ children, className, align = "start", side }: { children?: React.ReactNode; className?: string; align?: "start" | "center" | "end"; side?: "top" | "bottom" }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {children ?? (
          <Button className={cn("h-10 w-full gap-2 text-[14px]", className)}>
            <Plus className="size-[18px]" /> Create
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} side={side} sideOffset={8} className="w-80 p-1.5">
        {CREATE_ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={item.href}>
              {i === 4 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem asChild className="gap-3 rounded-lg px-2 py-2">
                <Link href={item.href}>
                  <Icon className="size-5 shrink-0 text-foreground" />
                  <span className="grid min-w-0">
                    <span className="text-[14px] font-medium text-foreground">{item.label}</span>
                    <span className="truncate text-[12px] text-muted-foreground">{item.description}</span>
                  </span>
                </Link>
              </DropdownMenuItem>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
