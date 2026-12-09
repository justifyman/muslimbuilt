"use client";

import { Upvote, UpvoteFilled } from "@/components/icons";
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

/**
 * An upvote. "box" is Peerlist's upvote box at the end of a row: a rounded square with the arrow in
 * a small disc over the count. Under the pointer it gets a coral edge and a soft coral halo; once
 * upvoted the disc fills coral, and the click makes the arrow hop and the count roll up. "pill" is
 * the outlined chip for page headers.
 */
export function UpvoteButton({
  id,
  kind = "listing",
  upvoted: initialUpvoted,
  count: initialCount,
  size = "default",
  variant = "pill",
  className,
}: {
  id: string;
  kind?: "listing" | "project" | "post";
  upvoted: boolean;
  count: number;
  size?: "sm" | "default" | "lg";
  variant?: "pill" | "box";
  className?: string;
}) {
  const [state, setState] = useState({ upvoted: initialUpvoted, count: initialCount });
  const [hops, setHops] = useState(0);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  const up = state.upvoted;
  const Icon = up ? UpvoteFilled : Upvote;
  const hop = hops > 0 && up ? "animate-upvote-hop" : undefined;
  return (
    <button
      type="button"
      aria-pressed={up}
      data-votes={state.count}
      aria-label={up ? "Remove upvote" : "Upvote"}
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const prev = state;
        setState({ upvoted: !prev.upvoted, count: prev.count + (prev.upvoted ? -1 : 1) });
        if (!prev.upvoted) setHops((h) => h + 1);
        startTransition(async () => {
          const res = await toggle(kind, id, prev.upvoted);
          if (feedback(res)) setState({ upvoted: res.data!.upvoted, count: res.data!.count });
          else setState(prev);
        });
      }}
      className={cn(
        "group/up relative z-10 inline-flex shrink-0 items-center justify-center border bg-background font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
        variant === "box"
          ? cn(
              "size-14 flex-col gap-1 rounded-xl text-[13px] leading-none shadow-xs transition-[border-color,box-shadow,transform] duration-200 active:scale-95",
              up ? "border-brand/60 ring-4 ring-brand/15" : "hover:border-brand/60 hover:ring-4 hover:ring-brand/15",
            )
          : cn(
              "gap-1.5 rounded-lg shadow-xs transition-colors",
              size === "lg" ? "h-10 px-4 text-[14px]" : size === "sm" ? "h-7 px-2.5 text-[12px]" : "h-8 px-3 text-[13px]",
              up ? "border-brand/50 bg-gold-soft text-brand" : "text-foreground hover:border-brand/50 hover:text-brand",
            ),
        className,
      )}
    >
      {variant === "box" ? (
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full transition-colors duration-200",
            up ? "bg-brand text-brand-foreground" : "bg-secondary text-foreground group-hover/up:bg-gold-soft group-hover/up:text-brand",
          )}
        >
          <span key={hops} className={cn("grid", hop)}>
            <Icon className="size-3.5" />
          </span>
        </span>
      ) : (
        <span key={hops} className={cn("grid", hop)}>
          <Icon className={size === "lg" ? "size-4" : "size-3.5"} />
        </span>
      )}
      <span className="relative overflow-hidden">
        <span key={state.count} className={cn("block font-mono", hops > 0 && "animate-count-roll", up && variant === "box" && "text-brand")}>
          {formatCount(state.count)}
        </span>
      </span>
    </button>
  );
}
