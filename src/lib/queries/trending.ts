import "server-only";
import { sql } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from "@/db";

export type TrendingItem = {
  kind: "project" | "gallery" | "post" | "listing";
  id: string;
  href: string;
  title: string;
  votes: number;
  image: string | null;
  color: string | null;
  byline: string;
};

/** The most upvoted things on muslimbuilt, whatever they are: projects, gallery work, posts or directory listings. */
export async function getTrending(limit = 4): Promise<TrendingItem[]> {
  // The same for everyone, so it is kept for a minute instead of asked for on every page.
  "use cache";
  cacheLife("minutes");
  const rows = (await db.execute(sql`
    select * from (
      select 'project' as kind, p.id::text as id, p.slug as key, p.title, p.upvote_count as votes,
             coalesce(p.cover->>'thumbUrl', p.cover->>'url') as image, p.cover->>'color' as color, u.display_name as byline, p.created_at
        from projects p join users u on u.id = p.owner_id
      union all
      select 'gallery', g.id::text, g.id::text, g.title, g.like_count,
             coalesce(g.media->>'thumbUrl', g.media->>'url'), g.media->>'color', u.display_name, g.created_at
        from gallery_items g join users u on u.id = g.author_id
       where (g.media->>'type') is distinct from 'video' or g.media ? 'thumbUrl'
      union all
      select 'post', po.id::text, po.id::text, po.title, po.upvotes,
             coalesce(po.images->0->>'thumbUrl', po.images->0->>'url'), po.images->0->>'color', u.display_name, po.created_at
        from posts po join users u on u.id = po.author_id
      union all
      select 'listing', l.id::text, l.slug, l.name, l.upvote_count, l.logo_url, null, l.tagline, l.created_at
        from listings l
    ) t
    order by votes desc, created_at desc
    limit ${limit}
  `)) as unknown as { kind: TrendingItem["kind"]; id: string; key: string; title: string; votes: number; image: string | null; color: string | null; byline: string }[];

  const HREF = { project: "/projects/", gallery: "/gallery/", post: "/post/", listing: "/directory/" } as const;
  return rows.map((r) => ({ kind: r.kind, id: r.id, href: HREF[r.kind] + r.key, title: r.title, votes: Number(r.votes), image: r.image, color: r.color, byline: r.byline }));
}

/** The tags used most across posts, projects, gallery work and listings. */
export async function getTrendingTags(limit = 8): Promise<{ tag: string; count: number }[]> {
  "use cache";
  cacheLife("minutes");
  const rows = (await db.execute(sql`
    select tag, count(*)::int as n from (
      select unnest(tags) as tag from posts
      union all select unnest(tags) from projects
      union all select unnest(tags) from gallery_items
      union all select unnest(tags) from listings
    ) t
    where tag <> ''
    group by tag
    order by n desc, tag
    limit ${limit}
  `)) as unknown as { tag: string; n: number }[];
  return rows.map((r) => ({ tag: r.tag, count: Number(r.n) }));
}
