import { FolderHeart, Lock } from "@/components/icons";
import Link from "next/link";
import type { Media } from "@/db/schema";

export function CollectionTile({ c }: { c: { id: string; name: string; isPrivate: boolean; count: number; preview: Media[] } }) {
  const [a, b, d] = c.preview;
  const cell = (m: Media | undefined, cls: string) =>
    m ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={m.thumbUrl ?? m.url} alt="" loading="lazy" className={`size-full object-cover ${cls}`} style={{ backgroundColor: m.color }} />
    ) : (
      <span className={`block size-full bg-muted ${cls}`} />
    );
  return (
    <Link href={`/collections/${c.id}`} className="group block">
      <div className="grid aspect-[4/3] grid-cols-[2fr_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-md transition-opacity group-hover:opacity-90">
        <div className="row-span-2">{a ? cell(a, "") : <span className="grid size-full place-items-center bg-muted text-muted-foreground"><FolderHeart className="size-6" /></span>}</div>
        <div>{cell(b, "")}</div>
        <div>{cell(d, "")}</div>
      </div>
      <p className="mt-2 flex items-center gap-1.5 font-medium">
        {c.name} {c.isPrivate ? <Lock className="size-3.5 text-muted-foreground" aria-label="Private" /> : null}
      </p>
      <p className="text-[13px] text-muted-foreground">
        {c.count} {c.count === 1 ? "item" : "items"}
      </p>
    </Link>
  );
}
