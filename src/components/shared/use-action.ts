"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/validation";

/**
 * Shows a toast for a failed action. "Log in…" errors get a Log in button
 * that returns the user to this page afterwards.
 */
export function useActionFeedback() {
  const router = useRouter();
  const pathname = usePathname();
  return useCallback(
    <T,>(result: ActionResult<T>, success?: string): result is Extract<ActionResult<T>, { ok: true }> => {
      if (result.ok) {
        if (success) toast.success(success);
        return true;
      }
      if (/^log in/i.test(result.error)) {
        toast(result.error, {
          action: { label: "Log in", onClick: () => router.push(`/login?next=${encodeURIComponent(pathname)}`) },
        });
      } else {
        toast.error(result.error);
      }
      return false;
    },
    [router, pathname],
  );
}
