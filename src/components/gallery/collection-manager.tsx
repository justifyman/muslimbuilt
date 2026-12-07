"use client";

import { Loader2, Pencil, Trash2 } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Field } from "@/components/forms/field";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { deleteCollection, updateCollection } from "@/lib/actions/gallery";

export function CollectionManager({
  collection,
}: {
  collection: { id: string; name: string; description: string; isPrivate: boolean };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ name: collection.name, description: collection.description, isPrivate: collection.isPrivate });
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-1.5">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Pencil /> Edit
          </Button>
        </DialogTrigger>
        <DialogContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const res = await updateCollection(collection.id, v);
                if (!res.ok) {
                  setError(res.fieldErrors?.name ?? res.error);
                  return;
                }
                toast.success("Collection updated");
                setOpen(false);
                router.refresh();
              });
            }}
            className="grid gap-4"
          >
            <DialogHeader>
              <DialogTitle>Edit collection</DialogTitle>
              <DialogDescription>Rename it, describe it, or make it private.</DialogDescription>
            </DialogHeader>
            <Field label="Name" htmlFor="c-name" error={error}>
              <Input id="c-name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} maxLength={60} />
            </Field>
            <Field label="Description" htmlFor="c-desc" optional>
              <Textarea id="c-desc" value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} maxLength={300} rows={3} />
            </Field>
            <label className="flex items-center justify-between gap-4 rounded-md border p-3">
              <span>
                <span className="block text-sm font-medium">Private</span>
                <span className="block text-[13px] text-muted-foreground">Only you can see a private collection.</span>
              </span>
              <Switch checked={v.isPrivate} onCheckedChange={(isPrivate) => setV({ ...v, isPrivate })} />
            </label>
            <DialogFooter>
              <Button type="submit" disabled={pending}>
                {pending ? <Loader2 className="animate-spin" /> : null} Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmAction
        title={`Delete “${collection.name}”?`}
        description="The collection is removed; the work in it stays in the gallery."
        action={async () => {
          const res = await deleteCollection(collection.id);
          return res.ok ? { ok: true, url: "/saved?tab=collections" } : res;
        }}
        successMessage="Collection deleted"
        trigger={
          <Button variant="ghost" size="icon-sm" className="rounded-md text-destructive" aria-label="Delete collection">
            <Trash2 />
          </Button>
        }
      />
    </div>
  );
}
