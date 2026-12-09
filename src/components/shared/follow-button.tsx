"use client";

import { Plus } from "@/components/icons";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/lib/actions/social";
import { cn } from "@/lib/utils";
import { useActionFeedback } from "./use-action";

export function FollowButton({
  userId,
  following: initial,
  size = "sm",
  tone = "dark",
  className,
}: {
  userId: string;
  following: boolean;
  size?: "sm" | "default" | "lg";
  /** "dark": Peerlist's near-black Follow button (hover cards, people lists). "chip": the small
      outlined Follow beside an author's name in the feed. */
  tone?: "brand" | "dark" | "chip";
  className?: string;
}) {
  const [following, setFollowing] = useState(initial);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  return (
    <Button
      type="button"
      size={size}
      // "brand" is the coral primary; the dark and chip tones paint themselves over a plain ghost button.
      variant={following ? "outline" : tone === "brand" ? "default" : "ghost"}
      disabled={pending}
      className={cn(
        "group/follow min-w-[78px] transition-[background-color,transform] active:scale-[0.97]",
        // "Following" turns into a red "Unfollow" under the pointer.
        following && "hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive",
        tone === "dark" && !following && "bg-foreground text-background shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-foreground/85 hover:text-background",
        tone === "chip" && "h-6 min-w-0 gap-1 rounded-md border px-2 text-[12px] font-semibold shadow-none [&_svg]:hidden",
        tone === "chip" && !following && "border-brand/30 text-brand hover:bg-gold-soft hover:text-brand",
        className,
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setFollowing(!following);
        startTransition(async () => {
          const res = await toggleFollow(userId);
          if (feedback(res)) setFollowing(res.data!.following);
          else setFollowing(following);
        });
      }}
    >
      {following ? (
        <>
          <span className="group-hover/follow:hidden">Following</span>
          <span className="hidden group-hover/follow:inline">Unfollow</span>
        </>
      ) : (
        <>
          <Plus className="size-3.5" /> Follow
        </>
      )}
    </Button>
  );
}
