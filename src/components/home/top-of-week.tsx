import { CaretUp, Heart } from "@/components/icons";
import Link from "next/link";
import { ListingLogo } from "@/components/directory/listing-logo";
import { getWeeklyTop } from "@/lib/queries/home";
import { formatCount } from "@/lib/utils";
import { Thumb } from "./thumb";

function Section({ title, href, empty, children }: { title: string; href: string; empty: boolean; children: React.ReactNode }) {
  return (
    <section className="border-t pt-4 first:border-t-0 first:pt-0">
      <div className="mb-1.5 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Link href={href} className="text-[13px] text-muted-foreground hover:text-foreground">
          See all
        </Link>
      </div>
      {empty ? <p className="py-1.5 text-[13px] text-muted-foreground">Nothing here yet.</p> : <ol>{children}</ol>}
    </section>
  );
}

function Item({ rank, href, visual, title, meta }: { rank: number; href: string; visual?: React.ReactNode; title: string; meta: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 py-1.5">
        <span className="w-3 shrink-0 text-[13px] text-muted-foreground tabular-nums">{rank}</span>
        {visual}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium group-hover:underline">{title}</span>
          <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">{meta}</span>
        </span>
      </Link>
    </li>
  );
}

const up = (n: number) => (
  <span className="flex shrink-0 items-center gap-0.5 tabular-nums">
    <CaretUp className="size-3" />
    {formatCount(n)}
  </span>
);

/** The right column: each section's three most-upvoted things this week. */
export async function TopOfWeek() {
  const w = await getWeeklyTop();
  return (
    <div className="grid gap-5">
      <h2 className="text-[15px] font-semibold">Top of the week</h2>
      <Section title="Projects" href="/projects?sort=popular" empty={!w.projects.length}>
        {w.projects.map((p, i) => (
          <Item key={p.id} rank={i + 1} href={p.href} visual={<Thumb media={p.image} label={p.title} className="size-9 text-sm" />} title={p.title} meta={up(p.votes)} />
        ))}
      </Section>
      <Section title="Gallery" href="/gallery?sort=top" empty={!w.gallery.length}>
        {w.gallery.map((g, i) => (
          <Item
            key={g.id}
            rank={i + 1}
            href={g.href}
            visual={<Thumb media={g.image} label={g.title} className="size-9 text-sm" />}
            title={g.title}
            meta={
              <>
                <span className="flex shrink-0 items-center gap-1 tabular-nums">
                  <Heart className="size-3" />
                  {formatCount(g.votes)}
                </span>
                <span aria-hidden>·</span>
                <span className="truncate">{g.author}</span>
              </>
            }
          />
        ))}
      </Section>
      <Section title="Forum" href="/popular" empty={!w.forum.length}>
        {w.forum.map((f, i) => (
          <Item
            key={f.id}
            rank={i + 1}
            href={f.href}
            title={f.title}
            meta={
              <>
                {up(f.votes)}
                <span aria-hidden>·</span>
                <span className="shrink-0">{f.comments} replies</span>
                <span aria-hidden>·</span>
                <span className="truncate">c/{f.community}</span>
              </>
            }
          />
        ))}
      </Section>
      <Section title="Directory" href="/directory" empty={!w.directory.length}>
        {w.directory.map((l, i) => (
          <Item
            key={l.id}
            rank={i + 1}
            href={l.href}
            visual={<ListingLogo listing={{ name: l.title, logoUrl: l.logoUrl, category: l.category }} className="size-9 text-sm" />}
            title={l.title}
            meta={
              <>
                {up(l.votes)}
                <span aria-hidden>·</span>
                <span className="truncate">{l.tagline}</span>
              </>
            }
          />
        ))}
      </Section>
    </div>
  );
}

export function TopOfWeekSkeleton() {
  return (
    <div className="grid gap-5">
      <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
      {[0, 1, 2, 3].map((s) => (
        <div key={s} className="grid gap-2.5">
          <div className="h-3.5 w-20 animate-pulse rounded-md bg-muted" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="size-9 animate-pulse rounded-md bg-muted" />
              <div className="h-3.5 flex-1 animate-pulse rounded-md bg-muted" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
