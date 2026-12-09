"use client";

import { Upvote, UpvoteFilled } from "@/components/icons";
import { useState, useTransition } from "react";
import { voteComment } from "@/lib/actions/comments";
import { votePost } from "@/lib/actions/posts";
import { cn, formatCount } from "@/lib/utils";
import { useActionFeedback } from "./use-action";

/**
 * Peerlist's upvote: an outlined arrow and its count, grey until you upvote, then coral and filled.
 * Upvoting makes the arrow hop and rolls the new count up into place. (There are no downvotes.)
 */
export function VoteButtons({
  id,
  kind,
  score: initialScore,
  myVote: initialVote,
  size = "default",
  variant = "plain",
}: {
  id: string;
  kind: "post" | "comment";
  score: number;
  myVote: number;
  size?: "default" | "sm";
  /** "pill": an outlined chip, for post pages where the upvote leads the row. */
  variant?: "plain" | "pill";
}) {
  const [state, setState] = useState({ score: initialScore, myVote: initialVote });
  const [hops, setHops] = useState(0);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  const up = state.myVote === 1;

  function toggle() {
    const next = up ? 0 : 1;
    const previous = state;
    setState({ score: state.score - state.myVote + next, myVote: next });
    if (next) setHops((h) => h + 1);
    startTransition(async () => {
      const res = kind === "post" ? await votePost(id, next) : await voteComment(id, next);
      if (feedback(res)) setState({ score: res.data!.score, myVote: res.data!.myVote });
      else setState(previous);
    });
  }

  const Icon = up ? UpvoteFilled : Upvote;
  const count = Math.max(0, state.score);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={up ? "Remove upvote" : "Upvote"}
      aria-pressed={up}
      aria-busy={pending}
      data-voted={up || undefined}
      className={cn(
        "group/vote flex items-center gap-1.5 tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        variant === "pill"
          ? cn("h-9 rounded-lg border px-3 text-[13px] font-semibold", up ? "border-brand/40 bg-gold-soft text-brand" : "bg-background text-foreground hover:border-brand/40 hover:text-brand")
          : cn("-ml-2 rounded-lg px-2 text-[13px] font-medium", size === "sm" ? "h-7" : "h-8", up ? "text-brand" : "text-muted-foreground hover:bg-gold-soft hover:text-brand"),
      )}
    >
      <span key={hops} className={cn("grid place-items-center", hops > 0 && up && "animate-upvote-hop")}>
        <Icon className={size === "sm" ? "size-4" : "size-[18px]"} />
      </span>
      <span className="relative overflow-hidden">
        <span key={count} className={cn("block font-mono text-[12px]", hops > 0 && "animate-count-roll")}>
          {formatCount(count)}
        </span>
      </span>
    </button>
  );
}
