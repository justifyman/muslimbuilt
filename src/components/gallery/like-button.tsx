"use client";

import { Heart, HeartFilled } from "@/components/icons";
import { useState, useTransition } from "react";
import { useActionFeedback } from "@/components/shared/use-action";
import { Button } from "@/components/ui/button";
import { toggleGalleryLike } from "@/lib/actions/gallery";
import { cn, formatCount } from "@/lib/utils";

export function LikeButton({
  id,
  liked: initialLiked,
  count: initialCount,
  variant = "outline",
  className,
}: {
  id: string;
  liked: boolean;
  count: number;
  variant?: "outline" | "ghost" | "overlay";
  className?: string;
}) {
  const [state, setState] = useState({ liked: initialLiked, count: initialCount });
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const prev = state;
    setState({ liked: !prev.liked, count: prev.count + (prev.liked ? -1 : 1) });
    startTransition(async () => {
      const res = await toggleGalleryLike(id);
      if (feedback(res)) setState({ liked: res.data!.liked, count: res.data!.count });
      else setState(prev);
    });
  }

  if (variant === "overlay") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={state.liked}
        aria-label={state.liked ? "Unlike" : "Like"}
        className={cn(
          "grid size-10 place-items-center rounded-md bg-white text-black transition-colors hover:bg-white/90",
          state.liked && "text-destructive",
          className,
        )}
      >
        {state.liked ? <HeartFilled className="size-[18px]" /> : <Heart className="size-[18px]" />}
      </button>
    );
  }
  return (
    <Button type="button" variant={variant} onClick={toggle} disabled={pending} aria-pressed={state.liked} className={cn(state.liked && "text-destructive", className)}>
      {state.liked ? <HeartFilled /> : <Heart />}
      {formatCount(state.count)}
    </Button>
  );
}
