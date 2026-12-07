"use client";

import { RotateCw, TriangleAlert } from "@/components/icons";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest =
    typeof error === "object" && error && "digest" in error
      ? String((error as { digest?: string }).digest ?? "")
      : "";
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[1200px] min-w-0 px-4 pt-6 pb-20">
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <span className="grid size-14 place-items-center rounded-md bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" />
        </span>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          We couldn&apos;t load this page. It may be a temporary problem — try
          again, or head back home.
        </p>
        {digest ? (
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Reference: {digest}
          </p>
        ) : null}
        <div className="mt-6 flex gap-2">
          <Button onClick={() => retry()}>
            <RotateCw /> Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
