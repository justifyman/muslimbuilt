"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleMembership } from "@/lib/actions/communities";
import { cn } from "@/lib/utils";
import { useActionFeedback } from "./use-action";

export function JoinButton({
  communityId,
  joined: initial,
  size = "sm",
  className,
  onChange,
}: {
  communityId: string;
  joined: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
  onChange?: (joined: boolean, memberCount: number) => void;
}) {
  const [joined, setJoined] = useState(initial);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  return (
    <Button
      type="button"
      size={size}
      variant={joined ? "outline" : "default"}
      disabled={pending}
      className={cn("group/join min-w-20 rounded-md", className)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setJoined(!joined);
        startTransition(async () => {
          const res = await toggleMembership(communityId);
          if (feedback(res)) {
            setJoined(res.data!.joined);
            onChange?.(res.data!.joined, res.data!.memberCount);
          } else setJoined(joined);
        });
      }}
    >
      {joined ? (
        <>
          <span className="group-hover/join:hidden">Joined</span>
          <span className="hidden group-hover/join:inline">Leave</span>
        </>
      ) : (
        "Join"
      )}
    </Button>
  );
}
