"use client";

import { ArrowBigDown, ArrowBigUp } from "@/components/icons";
import { useState, useTransition } from "react";
import { voteComment } from "@/lib/actions/comments";
import { votePost } from "@/lib/actions/posts";
import { cn, formatCount } from "@/lib/utils";
import { useActionFeedback } from "./use-action";

export function VoteButtons({
  id,
  kind,
  score: initialScore,
  myVote: initialVote,
  orientation = "horizontal",
  size = "default",
}: {
  id: string;
  kind: "post" | "comment";
  score: number;
  myVote: number;
  orientation?: "horizontal" | "vertical";
  size?: "default" | "sm";
}) {
  const [state, setState] = useState({ score: initialScore, myVote: initialVote });
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();

  function vote(direction: 1 | -1) {
    const next = state.myVote === direction ? 0 : direction;
    const previous = state;
    setState({ score: state.score - state.myVote + next, myVote: next });
    startTransition(async () => {
      const res = kind === "post" ? await votePost(id, next) : await voteComment(id, next);
      if (feedback(res)) setState({ score: res.data!.score, myVote: res.data!.myVote });
      else setState(previous);
    });
  }

  const icon = size === "sm" ? "size-3.5" : "size-[16px]";
  const up = state.myVote === 1;
  const down = state.myVote === -1;
  const h = size === "sm" ? "h-8" : "h-9";
  if (orientation === "vertical") {
    return (
      <div className="inline-flex flex-col items-center gap-1" aria-busy={pending}>
        <button type="button" onClick={() => vote(1)} aria-label="Upvote" aria-pressed={up} className={cn("grid size-9 place-items-center rounded-full hover:bg-accent", up ? "text-upvote" : "text-charcoal")}>
          <ArrowBigUp className={icon} />
        </button>
        <span className={cn("text-[14px] tabular-nums", up ? "text-upvote" : "text-charcoal")}>{formatCount(state.score)}</span>
        <button type="button" onClick={() => vote(-1)} aria-label="Downvote" aria-pressed={down} className={cn("grid size-9 place-items-center rounded-full hover:bg-accent", down ? "text-foreground" : "text-charcoal")}>
          <ArrowBigDown className={icon} />
        </button>
      </div>
    );
  }
  // Like Threads' heart: the icon and its count share one button; downvote sits quietly after.
  return (
    <div className="inline-flex items-center" aria-busy={pending}>
      <button
        type="button"
        onClick={() => vote(1)}
        aria-label="Upvote"
        aria-pressed={up}
        className={cn("flex items-center gap-1 rounded-full px-3 text-[14px] tabular-nums transition-colors hover:bg-accent", h, up ? "text-upvote" : "text-charcoal hover:text-foreground")}
      >
        <ArrowBigUp className={icon} />
        {formatCount(state.score)}
      </button>
      <button
        type="button"
        onClick={() => vote(-1)}
        aria-label="Downvote"
        aria-pressed={down}
        className={cn("-ml-1.5 grid place-items-center rounded-full transition-colors hover:bg-accent", h, size === "sm" ? "w-8" : "w-9", down ? "text-foreground" : "text-charcoal hover:text-foreground")}
      >
        <ArrowBigDown className={icon} />
      </button>
    </div>
  );
}
