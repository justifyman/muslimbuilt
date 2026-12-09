import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center">
      <p className="text-6xl font-bold tracking-tight">404</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-[14px] text-muted-foreground">It may have been moved, deleted, or never existed. Try searching for it instead.</p>
      <form action="/search" className="mt-6 flex w-full max-w-sm gap-2">
        <input
          name="q"
          placeholder="Search muslimbuilt"
          aria-label="Search muslimbuilt"
          className="h-10 flex-1 rounded-md border bg-background px-4 text-[14px] outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
        />
        <Button type="submit" className="h-10 rounded-md">
          Search
        </Button>
      </form>
      <Link href="/" className="mt-5 text-[14px] text-muted-foreground hover:text-foreground">
        ← Back to the home feed
      </Link>
    </div>
  );
}
