"use client";

import { BadgeCheck } from "@/components/icons";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/validation";

/** Curator-only control for featuring a listing or opportunity. */
export function FeatureToggle({ featured, action }: { featured: boolean; action: (featured: boolean) => Promise<ActionResult> }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await action(!featured);
          if (res.ok) toast.success(featured ? "No longer featured" : "Featured");
          else toast.error(res.error);
        })
      }
    >
      <BadgeCheck className={featured ? "text-primary" : undefined} />
      {featured ? "Unfeature" : "Feature"}
    </Button>
  );
}
