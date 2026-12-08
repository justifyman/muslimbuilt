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

/** The upvote pill: a caret and the count, outlined, red once you've voted. */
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
        "relative z-10 inline-flex shrink-0 items-center justify-center gap-1 rounded-[10px] border font-semibold tabular-nums transition-colors",
        size === "lg" ? "h-10 px-4 text-[15px]" : size === "sm" ? "h-7 px-2.5 text-[13px]" : "h-8 px-3 text-[14px]",
        state.upvoted ? "border-transparent bg-upvote/10 text-upvote hover:bg-upvote/15" : "border-input bg-card text-foreground hover:bg-muted",
        className,
      )}
    >
      <CaretUp className={size === "lg" ? "size-3.5" : "size-3"} />
      {formatCount(state.count)}
    </button>
  );
}
