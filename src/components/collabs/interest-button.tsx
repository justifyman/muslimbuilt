"use client";

import { Check, HandHeart, Loader2 } from "@/components/icons";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { expressInterest, withdrawInterest } from "@/lib/actions/collabs";

export function InterestButton({
  collabId,
  title,
  interested,
  signedIn,
  closed,
}: {
  collabId: string;
  title: string;
  interested: boolean;
  signedIn: boolean;
  closed: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <Button asChild size="lg" className="w-full">
        <Link href={`/login?next=/collaborations/${collabId}`}>
          <HandHeart /> Log in to express interest
        </Link>
      </Button>
    );
  }
  if (closed && !interested) {
    return (
      <Button size="lg" className="w-full" disabled>
        No longer accepting interest
      </Button>
    );
  }
  if (interested) {
    return (
      <div className="grid gap-2">
        <p className="flex items-center justify-center gap-1.5 rounded-md bg-muted py-2.5 text-[15px] font-semibold">
          <Check className="size-4" /> You&apos;ve expressed interest
        </p>
        <Button
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await withdrawInterest(collabId);
              if (res.ok) toast.success("Interest withdrawn");
              else toast.error(res.error);
            })
          }
        >
          {pending ? <Loader2 className="animate-spin" /> : null} Withdraw
        </Button>
      </div>
    );
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full">
          <HandHeart /> I&apos;m interested
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            startTransition(async () => {
              const res = await expressInterest(collabId, message);
              if (!res.ok) {
                setError(res.error);
                return;
              }
              toast.success("Sent — they've been notified");
              setOpen(false);
              setMessage("");
            });
          }}
        >
          <DialogHeader>
            <DialogTitle>Express interest</DialogTitle>
            <DialogDescription className="line-clamp-2">{title}</DialogDescription>
          </DialogHeader>
          <Textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError(undefined);
            }}
            rows={5}
            maxLength={2000}
            placeholder="Introduce yourself: relevant experience, links to your work, availability…"
            aria-invalid={!!error}
            autoFocus
          />
          {error ? <p className="-mt-2 text-[13px] text-destructive">{error}</p> : <p className="-mt-2 text-[13px] text-muted-foreground">They&apos;ll see your message and your profile.</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending || message.trim().length < 10}>
              {pending ? <Loader2 className="animate-spin" /> : null} Send
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function StatusToggle({ collabId, status, action }: { collabId: string; status: "open" | "closed"; action: (id: string, s: "open" | "closed") => Promise<{ ok: boolean; error?: string }> }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
     
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await action(collabId, status === "open" ? "closed" : "open");
          if (res.ok) toast.success(status === "open" ? "Closed — no new interest will be accepted" : "Reopened");
          else toast.error(res.error ?? "Something went wrong");
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : null}
      {status === "open" ? "Close request" : "Reopen"}
    </Button>
  );
}
