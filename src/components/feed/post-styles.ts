/**
 * Peerlist's post actions: a grey icon and its count with no box around it, tinting under the
 * pointer. (A plain module, so server pages can use these too.)
 */
export const ACTION =
  "-ml-2 h-8 gap-1.5 rounded-lg border-0 bg-transparent px-2 text-[13px] font-medium text-muted-foreground shadow-none hover:bg-secondary hover:text-foreground [&_svg:not([class*='size-'])]:size-[18px]";

/** A tag: Peerlist's small grey chip. */
export const FLAIR = "inline-flex h-6 items-center gap-1 rounded-md bg-secondary px-2 text-[12px] font-medium text-muted-foreground";
