"use client";

import { Bookmark, BookmarkFilled } from "@/components/icons";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { SaveTarget } from "@/db/schema";
import { toggleSave } from "@/lib/actions/social";
import { cn } from "@/lib/utils";
import { useActionFeedback } from "./use-action";

export function SaveButton({
  type,
  id,
  saved: initial,
  variant = "ghost",
  size = "sm",
  showLabel = true,
  className,
}: {
  type: SaveTarget;
  id: string;
  saved: boolean;
  variant?: "ghost" | "outline" | "secondary";
  size?: "sm" | "default" | "icon-sm" | "icon" | "lg";
  showLabel?: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(initial);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      aria-pressed={saved}
      disabled={pending}
      className={cn("text-muted-foreground", className, saved && "text-primary")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setSaved(!saved);
        startTransition(async () => {
          const res = await toggleSave(type, id);
          if (feedback(res)) {
            setSaved(res.data!.saved);
            toast.success(res.data!.saved ? "Saved" : "Removed from saved");
          } else setSaved(saved);
        });
      }}
    >
      {saved ? <BookmarkFilled /> : <Bookmark />}
      {showLabel ? <span>{saved ? "Saved" : "Save"}</span> : <span className="sr-only">{saved ? "Saved" : "Save"}</span>}
    </Button>
  );
}
