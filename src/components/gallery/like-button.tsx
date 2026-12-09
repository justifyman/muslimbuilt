"use client";

import { Upvote, UpvoteFilled } from "@/components/icons";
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
  variant?: "outline" | "ghost" | "overlay" | "pill";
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

  const Icon = state.liked ? UpvoteFilled : Upvote;
  if (variant === "pill") {
    // The like pill under a post, as VoteButtons draws it.
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={state.liked}
        aria-busy={pending}
        aria-label={state.liked ? "Unlike" : "Like"}
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[14px] font-semibold tabular-nums transition-colors",
          state.liked ? "border-brand bg-brand text-brand-foreground hover:bg-brand/85" : "border-edge bg-background text-foreground hover:border-brand hover:text-brand",
          className,
        )}
      >
        <Icon className="size-4" />
        {formatCount(state.count)}
      </button>
    );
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
          "grid size-10 place-items-center rounded-full bg-white text-black transition-colors hover:bg-white/90",
          className,
        )}
      >
        <Icon className="size-[18px]" />
      </button>
    );
  }
  return (
    <Button type="button" variant={variant} onClick={toggle} disabled={pending} aria-pressed={state.liked} className={className}>
      <Icon />
      {formatCount(state.count)}
    </Button>
  );
}
