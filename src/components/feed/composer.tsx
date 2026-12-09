import { ImagePlus, Link2, Note } from "@/components/icons";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { Viewer } from "@/lib/auth";

/**
 * Peerlist's "What are you working on?" box, at the top of a community's posts: your avatar, the prompt, a row
 * of tools (a picture, a link, a write-up) and the coral Post pill. Each opens the full post form.
 */
export function Composer({ viewer, communitySlug }: { viewer: Viewer; communitySlug?: string }) {
  const href = communitySlug ? `/submit?c=${communitySlug}` : "/submit";
  const withType = (type: string) => `${href}${href.includes("?") ? "&" : "?"}type=${type}`;
  const tool = "grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";
  return (
    <div className="-mx-4 flex gap-3 border-b px-4 py-4">
      <UserAvatar user={viewer} className="size-10" />
      <div className="min-w-0 flex-1">
        <Link href={href} className="block rounded-lg py-2 text-[15px] text-faint transition-colors hover:text-muted-foreground">
          What are you working on?
        </Link>
        <div className="mt-1 flex items-center justify-between">
          <div className="-ml-1.5 flex items-center gap-0.5">
            <Link href={withType("showcase")} className={tool} aria-label="Post pictures" title="Pictures">
              <ImagePlus className="size-[18px]" />
            </Link>
            <Link href={withType("resource")} className={tool} aria-label="Share a link" title="Link">
              <Link2 className="size-[18px]" />
            </Link>
            <Link href={withType("discussion")} className={tool} aria-label="Write something longer" title="Write-up">
              <Note className="size-[18px]" />
            </Link>
          </div>
          <Link
            href={href}
            className="inline-flex h-8 items-center rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]"
          >
            Post
          </Link>
        </div>
      </div>
    </div>
  );
}
