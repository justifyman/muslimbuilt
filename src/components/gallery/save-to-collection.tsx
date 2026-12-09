"use client";

import { Bookmark, BookmarkFilled, Check, FolderPlus, Loader2, Lock } from "@/components/icons";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { useActionFeedback } from "@/components/shared/use-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { createCollection, toggleCollectionItem } from "@/lib/actions/gallery";
import { toggleSave } from "@/lib/actions/social";
import { cn } from "@/lib/utils";

type Collection = { id: string; name: string; isPrivate: boolean; hasItem: boolean };

/**
 * Pinterest-style save: one click saves to "Saved"; the popover also lets you
 * file the item into collections (and create new ones).
 */
export function SaveToCollection({
  itemId,
  saved: initialSaved,
  collections: initialCollections,
  signedIn,
  variant = "default",
}: {
  itemId: string;
  saved: boolean;
  collections: Collection[];
  signedIn: boolean;
  variant?: "default" | "overlay";
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [cols, setCols] = useState(initialCollections);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const feedback = useActionFeedback();

  function quickSave() {
    const prev = saved;
    setSaved(!prev);
    startTransition(async () => {
      const res = await toggleSave("gallery", itemId);
      if (feedback(res)) {
        setSaved(res.data!.saved);
        toast.success(res.data!.saved ? "Saved" : "Removed from saved");
      } else setSaved(prev);
    });
  }

  if (!signedIn) {
    return (
      <Button
        type="button"
        className={cn("rounded-md", variant === "overlay" && "h-9 shadow-sm")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          feedback({ ok: false, error: "Log in to save work." });
        }}
      >
        <Bookmark /> Save
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative z-10 flex" onClick={(e) => e.preventDefault()}>
        <Button
          type="button"
          variant={saved ? "secondary" : "default"}
          className={cn("rounded-l-md rounded-r-none pr-2.5", variant === "overlay" && "h-10")}
          onClick={(e) => {
            e.stopPropagation();
            quickSave();
          }}
          disabled={pending}
        >
          {saved ? <BookmarkFilled /> : <Bookmark />}
          {saved ? "Saved" : "Save"}
        </Button>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant={saved ? "secondary" : "default"}
            className={cn("rounded-l-none rounded-r-md border-l border-l-white/20 px-2", variant === "overlay" && "h-10")}
            aria-label="Save to a collection"
            onClick={(e) => e.stopPropagation()}
          >
            <FolderPlus />
          </Button>
        </PopoverTrigger>
      </div>
      <PopoverContent align="end" className="w-72 p-2" onClick={(e) => e.stopPropagation()}>
        <p className="px-2 pt-1 pb-2 text-sm font-medium">Save to a collection</p>
        <div className="grid max-h-60 gap-0.5 overflow-y-auto">
          {cols.length ? (
            cols.map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await toggleCollectionItem(c.id, itemId);
                    if (feedback(res)) {
                      setCols((all) => all.map((x) => (x.id === c.id ? { ...x, hasItem: res.data!.added } : x)));
                      toast.success(res.data!.added ? `Added to ${c.name}` : `Removed from ${c.name}`);
                    }
                  })
                }
                className="flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-muted"
              >
                <span className={cn("grid size-5 place-items-center rounded-md border", c.hasItem && "border-primary bg-primary text-primary-foreground")}>
                  {c.hasItem ? <Check className="size-3.5" /> : null}
                </span>
                <span className="flex-1 truncate">{c.name}</span>
                {c.isPrivate ? <Lock className="size-3.5 text-muted-foreground" /> : null}
              </button>
            ))
          ) : (
            <p className="px-2 py-1 text-[12px] text-muted-foreground">No collections yet — create your first one.</p>
          )}
        </div>
        <form
          className="mt-2 flex gap-1.5 border-t pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            startTransition(async () => {
              const res = await createCollection({ name, description: "", isPrivate: false }, itemId);
              if (feedback(res)) {
                setCols((all) => [{ id: res.data!.id, name: res.data!.name, isPrivate: false, hasItem: true }, ...all]);
                setName("");
                toast.success(`Created “${res.data!.name}”`);
              }
            });
          }}
        >
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New collection" maxLength={60} className="h-8" />
          <Button type="submit" size="sm" disabled={pending || !name.trim()}>
            {pending ? <Loader2 className="animate-spin" /> : "Create"}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
