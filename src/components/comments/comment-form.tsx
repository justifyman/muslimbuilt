"use client";

import { Loader2 } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { useActionFeedback } from "@/components/shared/use-action";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { CommentTarget } from "@/db/schema";
import { addComment, editComment } from "@/lib/actions/comments";
import { cn } from "@/lib/utils";

export function CommentForm({
  targetType,
  targetId,
  parentId,
  signedIn,
  autoFocus,
  placeholder = "Add to the conversation…",
  onDone,
  onCancel,
  editing,
  className,
}: {
  targetType: CommentTarget;
  targetId: string;
  parentId?: string;
  signedIn: boolean;
  autoFocus?: boolean;
  placeholder?: string;
  onDone?: () => void;
  onCancel?: () => void;
  editing?: { id: string; body: string };
  className?: string;
}) {
  const [body, setBody] = useState(editing?.body ?? "");
  const [focused, setFocused] = useState(!!autoFocus);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();
  const pathname = usePathname();

  if (!signedIn) {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-[15px]", className)}>
        <span className="text-muted-foreground">Log in to join the conversation.</span>
        <Button asChild size="sm">
          <Link href={`/login?next=${encodeURIComponent(pathname)}`}>Log in</Link>
        </Button>
      </div>
    );
  }

  const expanded = focused || !!body || !!parentId || !!editing;
  return (
    <form
      className={cn("rounded-md border transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (!body.trim()) return;
        startTransition(async () => {
          const res = editing
            ? await editComment(editing.id, body)
            : await addComment({ targetType, targetId, parentId, body });
          if (feedback(res)) {
            setBody("");
            setFocused(false);
            onDone?.();
          }
        });
      }}
    >
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onFocus={() => setFocused(true)}
        autoFocus={autoFocus}
        placeholder={placeholder}
        rows={expanded ? 3 : 1}
        maxLength={10000}
        className="min-h-0 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
        }}
      />
      {expanded ? (
        <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
          <span className="text-sm text-muted-foreground">Markdown supported · ⌘/Ctrl + Enter to send</span>
          <div className="flex gap-2">
            {onCancel || body ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setBody(editing?.body ?? "");
                  setFocused(false);
                  onCancel?.();
                }}
              >
                Cancel
              </Button>
            ) : null}
            <Button type="submit" size="sm" disabled={pending || !body.trim()}>
              {pending ? <Loader2 className="animate-spin" /> : null}
              {editing ? "Save" : parentId ? "Reply" : "Comment"}
            </Button>
          </div>
        </div>
      ) : null}
    </form>
  );
}
