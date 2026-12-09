"use client";

import { ShareUp } from "@/components/icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ShareButton({
  path,
  title,
  size = "sm",
  variant = "ghost",
  showLabel = true,
  className,
}: {
  path: string;
  title: string;
  size?: "sm" | "default" | "icon-sm" | "icon";
  variant?: "ghost" | "outline" | "secondary";
  showLabel?: boolean;
  className?: string;
}) {
  async function share(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Cancelled — fall through to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link");
    }
  }
  return (
    <Button type="button" variant={variant} size={size} onClick={share} className={cn("text-muted-foreground", className)}>
      <ShareUp />
      {showLabel ? <span>Share</span> : <span className="sr-only">Share</span>}
    </Button>
  );
}
