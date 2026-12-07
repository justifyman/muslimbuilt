"use client";

import { Check, UserPlus } from "@/components/icons";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/lib/actions/social";
import { cn } from "@/lib/utils";
import { useActionFeedback } from "./use-action";

export function FollowButton({
  userId,
  following: initial,
  size = "sm",
  className,
}: {
  userId: string;
  following: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const [following, setFollowing] = useState(initial);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  return (
    <Button
      type="button"
      size={size}
      variant={following ? "outline" : "default"}
      disabled={pending}
      className={cn("group/follow min-w-24", className)}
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
          <Check className="group-hover/follow:hidden" />
          <span className="group-hover/follow:hidden">Following</span>
          <span className="hidden group-hover/follow:inline">Unfollow</span>
        </>
      ) : (
        <>
          <UserPlus />
          Follow
        </>
      )}
    </Button>
  );
}
