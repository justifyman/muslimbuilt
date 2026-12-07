"use client";

import { Loader2, UserMinus } from "@/components/icons";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addModerator, removeModerator } from "@/lib/actions/communities";
import type { UserRef } from "@/lib/queries/shared";

export function ModeratorManager({ communityId, moderators }: { communityId: string; moderators: UserRef[] }) {
  const [username, setUsername] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <div className="grid gap-4">
      <ul className="grid gap-2">
        {moderators.map((m) => (
          <li key={m.id} className="flex items-center gap-3 rounded-md border p-2.5">
            <UserAvatar user={m} className="size-8" />
            <span className="flex-1 text-sm">
              <span className="font-medium">{m.displayName}</span>
              <span className="block text-[13px] text-muted-foreground">@{m.username}</span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={pending || moderators.length <= 1}
              onClick={() =>
                startTransition(async () => {
                  const res = await removeModerator(communityId, m.id);
                  if (res.ok) toast.success(`${m.displayName} is no longer a moderator`);
                  else toast.error(res.error);
                })
              }
            >
              <UserMinus /> Remove
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!username.trim()) return;
          startTransition(async () => {
            const res = await addModerator(communityId, username.trim());
            if (res.ok) {
              toast.success(`@${username.replace(/^@/, "")} is now a moderator`);
              setUsername("");
            } else toast.error(res.error);
          });
        }}
      >
        <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@username" className="max-w-60" />
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null} Add moderator
        </Button>
      </form>
    </div>
  );
}
