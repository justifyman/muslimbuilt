import { TabsNav } from "@/components/shared/tabs-nav";
import type { CommentTarget } from "@/db/schema";
import { getCommentTree, type CommentSort } from "@/lib/queries/comments";
import { CommentForm } from "./comment-form";
import { CommentThread } from "./comment-thread";

/** Server-rendered comments for any commentable item (posts, projects, gallery). */
export async function CommentsSection({
  targetType,
  targetId,
  ownerId,
  viewerId,
  canModerate,
  sort = "top",
  basePath,
  data,
}: {
  targetType: CommentTarget;
  targetId: string;
  ownerId: string;
  viewerId: string | null;
  canModerate: boolean;
  sort?: CommentSort;
  basePath: string;
  /** Comments the page already loaded alongside the item; fetched here otherwise. */
  data?: Awaited<ReturnType<typeof getCommentTree>>;
}) {
  const { tree, total } = data ?? (await getCommentTree(targetType, targetId, viewerId, sort));
  return (
    <section id="comments" className="scroll-mt-20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold tracking-tight">
          {total} {total === 1 ? "comment" : "comments"}
        </h2>
        <TabsNav
          size="sm"
          active={sort}
          tabs={(["top", "new", "old"] as const).map((s) => ({
            value: s,
            label: s === "top" ? "Top" : s === "new" ? "Newest" : "Oldest",
            href: `${basePath}?sort=${s}#comments`,
          }))}
        />
      </div>
      <CommentForm targetType={targetType} targetId={targetId} signedIn={!!viewerId} className="mb-6" />
      <CommentThread
        tree={tree}
        targetType={targetType}
        targetId={targetId}
        viewerId={viewerId}
        ownerId={ownerId}
        canModerate={canModerate}
      />
    </section>
  );
}
