"use client";

import { Plus } from "@/components/icons";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { CREATE_ITEMS } from "./nav-config";

export function CreateMenu({ variant = "full", className }: { variant?: "full" | "header"; className?: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {variant === "full" ? (
          <Button size="lg" className={cn("w-full", className)}>
            <Plus className="size-4" /> Create
          </Button>
        ) : (
          <Button size="sm" className={cn("max-sm:size-9 max-sm:px-0", className)} aria-label="Create">
            <Plus className="size-3.5" />
            <span className="max-sm:sr-only">Create</span>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={variant === "header" ? "end" : "start"} className="w-80 p-1.5">
        {CREATE_ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={item.href}>
              {i === 3 || i === 6 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem asChild className="gap-3 py-2.5">
                <Link href={item.href}>
                  <Icon className="size-[18px] text-muted-foreground" />
                  <span className="grid">
                    <span className="text-[15px] font-semibold">{item.label}</span>
                    <span className="text-[13px] text-muted-foreground">{item.description}</span>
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
