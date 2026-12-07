import { ImagePlus, Link2 } from "@/components/icons";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import type { Viewer } from "@/lib/auth";

/** A prompt at the top of a community's posts; it opens the full post form. */
export function Composer({ viewer, communitySlug }: { viewer: Viewer; communitySlug?: string }) {
  const href = communitySlug ? `/submit?c=${communitySlug}` : "/submit";
  const withType = (type: string) => `${href}${href.includes("?") ? "&" : "?"}type=${type}`;
  return (
    <div className="flex gap-3 border-b pt-1 pb-3">
      <UserAvatar user={viewer} className="size-9" />
      <div className="min-w-0 flex-1">
        <Link href={href} className="block truncate py-1.5 text-[17px] text-muted-foreground transition-colors hover:text-foreground/70">
          What are you working on?
        </Link>
        <div className="mt-1 flex items-center justify-between border-t pt-2">
          <div className="-ml-2 flex text-muted-foreground">
            <Link href={withType("showcase")} className="grid size-9 place-items-center rounded-md hover:bg-muted hover:text-foreground" aria-label="Post images">
              <ImagePlus className="size-[18px]" />
            </Link>
            <Link href={withType("resource")} className="grid size-9 place-items-center rounded-md hover:bg-muted hover:text-foreground" aria-label="Share a link">
              <Link2 className="size-[18px]" />
            </Link>
          </div>
          <Button asChild size="sm" className="px-4">
            <Link href={href}>Post</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
