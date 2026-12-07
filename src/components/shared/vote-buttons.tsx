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

  const icon = size === "sm" ? "size-3.5" : "size-4";
  const horizontal = orientation === "horizontal";
  const up = state.myVote === 1;
  const down = state.myVote === -1;
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md",
        horizontal ? cn("gap-0.5 bg-secondary", size === "sm" ? "h-8" : "h-9") : "flex-col gap-1",
        horizontal && up && "bg-upvote text-primary-foreground",
        horizontal && down && "bg-downvote text-white",
      )}
      aria-busy={pending}
    >
      <button
        type="button"
        onClick={() => vote(1)}
        aria-label="Upvote"
        aria-pressed={up}
        className={cn(
          "grid h-full place-items-center rounded-md px-2.5 transition-colors",
          horizontal ? "hover:bg-foreground/10" : "size-9 text-muted-foreground hover:bg-muted hover:text-upvote",
          horizontal && !up && !down && "text-foreground hover:text-upvote",
          !horizontal && up && "text-upvote",
        )}
      >
        <ArrowBigUp className={icon} />
      </button>
      <span
        className={cn(
          "min-w-5 text-center text-sm font-bold tabular-nums",
          !horizontal && up && "text-upvote",
          !horizontal && down && "text-downvote",
        )}
      >
        {formatCount(state.score)}
      </span>
      <button
        type="button"
        onClick={() => vote(-1)}
        aria-label="Downvote"
        aria-pressed={down}
        className={cn(
          "grid h-full place-items-center rounded-md px-2.5 transition-colors",
          horizontal ? "hover:bg-foreground/10" : "size-9 text-muted-foreground hover:bg-muted hover:text-downvote",
          horizontal && !up && !down && "text-foreground hover:text-downvote",
          !horizontal && down && "text-downvote",
        )}
      >
        <ArrowBigDown className={icon} />
      </button>
    </div>
  );
}
