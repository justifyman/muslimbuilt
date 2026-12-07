"use client";

import { CaretUp } from "@/components/icons";
import { useState, useTransition } from "react";
import { useActionFeedback } from "@/components/shared/use-action";
import { toggleListingUpvote } from "@/lib/actions/listings";
import { votePost } from "@/lib/actions/posts";
import { toggleProjectUpvote } from "@/lib/actions/projects";
import { cn, formatCount } from "@/lib/utils";

async function toggle(kind: "listing" | "project" | "post", id: string, upvoted: boolean) {
  if (kind === "post") {
    const res = await votePost(id, upvoted ? 0 : 1);
    return res.ok ? { ...res, data: { upvoted: res.data!.myVote === 1, count: res.data!.score } } : res;
  }
  return kind === "project" ? toggleProjectUpvote(id) : toggleListingUpvote(id);
}

/** The Product Hunt-style upvote box: a caret over the count, filled once you've voted. */
export function UpvoteButton({
  id,
  kind = "listing",
  upvoted: initialUpvoted,
  count: initialCount,
  size = "default",
  className,
}: {
  id: string;
  kind?: "listing" | "project" | "post";
  upvoted: boolean;
  count: number;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const [state, setState] = useState({ upvoted: initialUpvoted, count: initialCount });
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  return (
    <button
      type="button"
      aria-pressed={state.upvoted}
      data-votes={state.count}
      aria-label={state.upvoted ? "Remove upvote" : "Upvote"}
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const prev = state;
        setState({ upvoted: !prev.upvoted, count: prev.count + (prev.upvoted ? -1 : 1) });
        startTransition(async () => {
          const res = await toggle(kind, id, prev.upvoted);
          if (feedback(res)) setState({ upvoted: res.data!.upvoted, count: res.data!.count });
          else setState(prev);
        });
      }}
      className={cn(
        "relative z-10 flex shrink-0 flex-col items-center justify-center rounded-md border bg-background font-semibold tabular-nums transition-colors hover:border-foreground",
        size === "lg" ? "h-16 w-16 text-base" : size === "sm" ? "h-11 w-10 text-xs" : "h-14 w-12 text-[13px]",
        state.upvoted && "border-foreground bg-foreground text-background",
        className,
      )}
    >
      <CaretUp className={cn(size === "lg" ? "size-5" : "size-4", "-my-0.5")} />
      {formatCount(state.count)}
    </button>
  );
}
