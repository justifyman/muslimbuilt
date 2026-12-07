import { CaretUp, Heart } from "@/components/icons";
import Link from "next/link";
import { getTopMakings } from "@/lib/queries/home";
import { formatCount } from "@/lib/utils";

/** The week's three most-upvoted makings: just the picture, with the name and a line underneath. */
export async function TopMakings() {
  const { thisWeek, items } = await getTopMakings();
  if (!items.length) return null;
  return (
    <section aria-labelledby="top-makings" className="mb-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="top-makings" className="text-[15px] font-semibold">
          {thisWeek ? "Top this week" : "Top makings"}
        </h2>
        <Link href="/projects?sort=popular" className="text-[13px] text-muted-foreground hover:text-foreground">
          See all
        </Link>
      </div>
      <ol className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
        {items.map((t, i) => {
          const src = t.image.type === "video" ? t.image.thumbUrl : (t.image.thumbUrl ?? t.image.url);
          const Vote = t.kind === "gallery" ? Heart : CaretUp;
          return (
            <li key={t.id} className="w-[64%] shrink-0 snap-start sm:w-auto">
              <Link href={t.href} className="group block">
                <span
                  className="relative block aspect-[16/10] overflow-hidden rounded-md border"
                  style={{ backgroundColor: t.image.color ?? "var(--muted)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {src ? <img src={src} alt="" className="size-full object-cover transition-opacity group-hover:opacity-90" /> : null}
                  <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-md bg-background/90 text-xs font-semibold tabular-nums">
                    {i + 1}
                  </span>
                </span>
                <span className="mt-2 flex items-start justify-between gap-2">
                  <span className="line-clamp-1 text-sm font-semibold group-hover:underline">{t.title}</span>
                  <span className="flex shrink-0 items-center gap-0.5 pt-px text-xs text-muted-foreground tabular-nums">
                    <Vote className="size-3" />
                    {formatCount(t.votes)}
                  </span>
                </span>
                {t.blurb ? <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{t.blurb}</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function TopMakingsSkeleton() {
  return (
    <div className="mb-8">
      <div className="mb-3 h-4 w-28 animate-pulse rounded-md bg-muted" />
      <div className="grid grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className="aspect-[16/10] animate-pulse rounded-md bg-muted" />
            <div className="mt-2 h-3.5 w-2/3 animate-pulse rounded-md bg-muted" />
            <div className="mt-1.5 h-3 w-full animate-pulse rounded-md bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
