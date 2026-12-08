"use client";

import { Plus } from "@/components/icons";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toggleFollow } from "@/lib/actions/social";
import { useActionFeedback } from "./use-action";

/** The little "+" on an avatar: follow its owner in one tap, then it disappears. */
export function FollowBadge({ userId, name, loggedIn }: { userId: string; name: string; loggedIn: boolean }) {
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  if (done) return null;
  const cls =
    "absolute -right-1 -bottom-1 z-10 grid size-[18px] place-items-center rounded-full bg-white text-black shadow-[0_0_0_0.5px_rgba(0,0,0,0.18),0_1px_3px_rgba(0,0,0,0.18)] ring-2 ring-card transition-transform hover:scale-110 active:scale-95";
  if (!loggedIn) {
    return (
      <Link href="/login" aria-label={`Log in to follow ${name}`} className={cls}>
        <Plus className="size-2.5" />
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Follow ${name}`}
      disabled={pending}
      className={cls}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDone(true);
        startTransition(async () => {
          const res = await toggleFollow(userId);
          if (!feedback(res)) setDone(false);
        });
      }}
    >
      <Plus className="size-2.5" />
    </button>
  );
}
