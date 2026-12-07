import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import type { ListingCategory, Media } from "@/db/schema";
import { FORUM_POST_TYPES, HOME_PAGE_MAKINGS, MAKING_POST_TYPES, type HomeTab } from "@/lib/home";
import { excerpt } from "@/lib/utils";
import { listGallery, type GalleryCardData } from "./gallery";
import { listListings, type ListingCardData } from "./listings";
import { getFeed, type PostCardData } from "./posts";
import { listProjects } from "./projects";
import type { UserRef } from "./shared";

/**
 * The homepage is a launch board. Its main list is "makings": projects plus showcase and
 * project-update posts, ranked like Product Hunt. A forum post, a gallery piece and a
 * directory listing are mixed into every page of nine makings.
 */

const list = (values: readonly string[]) => sql.join(values.map((v) => sql`${v}`), sql`, `);
const WEEK = sql.raw(`interval '7 days'`);
const WINDOW: Partial<Record<HomeTab, SQL>> = { today: sql.raw(`interval '1 day'`), week: WEEK };

// ─── Top 3 ───────────────────────────────────────────────────────────────────

export type TopMaking = {
  id: string;
  href: string;
  title: string;
  blurb: string;
  image: Media;
  votes: number;
  kind: "project" | "gallery" | "post";
};

/**
 * The three makings with the most votes received in the last seven days (project upvotes,
 * gallery likes, showcase upvotes). Ties, and quiet weeks, fall back to all-time votes; the
 * heading only says "this week" when all three were actually voted on this week.
 */
export const getTopMakings = cache(async (): Promise<{ thisWeek: boolean; items: TopMaking[] }> => {
  const rows = (await db.execute(sql`
    select c.*, a.display_name as author from (
      select 'project' as kind, p.id, p.slug, p.title, p.summary as blurb, p.cover as image, p.upvote_count as total, p.owner_id as author_id,
        (select count(*) from project_upvotes u where u.project_id = p.id and u.created_at > now() - ${WEEK})::int as week
        from projects p where p.cover is not null
      union all
      select 'gallery', g.id, null, g.title, g.description, g.media, g.like_count, g.author_id,
        (select count(*) from gallery_likes l where l.item_id = g.id and l.created_at > now() - ${WEEK})::int
        from gallery_items g where (g.media ->> 'type') is distinct from 'video' or g.media ? 'thumbUrl'
      union all
      select 'post', po.id, null, po.title, po.body, po.images -> 0, po.upvotes, po.author_id,
        (select count(*) from post_votes v where v.post_id = po.id and v.value > 0 and v.created_at > now() - ${WEEK})::int
        from posts po where po.type in (${list(MAKING_POST_TYPES)}) and jsonb_array_length(po.images) > 0
    ) c
    join users a on a.id = c.author_id
    order by week desc, total desc
    limit 3
  `)) as unknown as { kind: TopMaking["kind"]; id: string; slug: string | null; title: string; blurb: string; image: Media; total: number; week: number; author: string }[];

  return {
    thisWeek: rows.length === 3 && rows.every((r) => r.week > 0),
    items: rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      href: r.kind === "project" ? `/projects/${r.slug}` : r.kind === "gallery" ? `/gallery/${r.id}` : `/post/${r.id}`,
      title: r.title,
      blurb: excerpt(r.blurb ?? "", 90) || `by ${r.author}`,
      image: r.image,
      votes: Number(r.total),
    })),
  };
});

// ─── Main list ───────────────────────────────────────────────────────────────

export type MakingRowData = {
  kind: "project" | "post";
  id: string;
  href: string;
  title: string;
  tagline: string;
  image: Media | null;
  /** "Project", "Showcase" or "Project update". */
  label: string;
  /** c/slug for posts, the category for projects. */
  place: { label: string; href: string };
  tags: string[];
  author: UserRef;
  createdAt: Date;
  comments: number;
  votes: number;
  voted: boolean;
};

export type HomeItem =
  | { id: string; type: "making"; making: MakingRowData }
  | { id: string; type: "forum"; post: PostCardData }
  | { id: string; type: "gallery"; item: GalleryCardData }
  | { id: string; type: "directory"; listing: ListingCardData }
  | { id: string; type: "divider"; label: string };

const MAKINGS = sql`(
  select 'project' as kind, p.id, p.upvote_count as votes, p.comment_count as comments, p.created_at, p.owner_id as author_id
    from projects p
  union all
  select 'post', po.id, po.score, po.comment_count, po.created_at, po.author_id
    from posts po where po.type in (${list(MAKING_POST_TYPES)})
) m`;

function makingsWhere(tab: HomeTab, viewerId: string | null, exclude: string[]) {
  const where: SQL[] = [sql`true`];
  if (exclude.length) where.push(sql`m.id not in (${list(exclude)})`);
  if (tab === "following") {
    where.push(viewerId ? sql`m.author_id in (select following_id from follows where follower_id = ${viewerId})` : sql`false`);
  }
  return sql.join(where, sql` and `);
}

function makingsOrder(tab: HomeTab, viewerId: string | null) {
  if (tab === "all") return sql`m.votes desc, m.comments desc, m.created_at desc`;
  if (tab === "following") return sql`m.created_at desc`;
  // Inside the window: most votes first, like a daily leaderboard. After it: a "hot" score
  // (votes and comments, decaying with age), nudged up for people you follow.
  const boost = viewerId
    ? sql`+ case when m.author_id in (select following_id from follows where follower_id = ${viewerId}) then 0.5 else 0 end`
    : sql``;
  return sql`(m.created_at > now() - ${WINDOW[tab]!}) desc,
    case when m.created_at > now() - ${WINDOW[tab]!} then m.votes end desc nulls last,
    (ln(greatest(m.votes, 0) + 2) + m.comments * 0.05 + extract(epoch from m.created_at) / 45000 ${boost}) desc,
    m.created_at desc`;
}

async function hydrateMakings(refs: { kind: string; id: string }[], viewerId: string | null): Promise<MakingRowData[]> {
  const projectIds = refs.filter((r) => r.kind === "project").map((r) => r.id);
  const postIds = refs.filter((r) => r.kind === "post").map((r) => r.id);
  const [{ projects }, { posts }] = await Promise.all([
    projectIds.length ? listProjects({ viewerId, ids: projectIds, limit: projectIds.length }) : { projects: [] },
    postIds.length ? getFeed({ feed: "new", viewerId, ids: postIds, limit: postIds.length }) : { posts: [] },
  ]);
  const byKey = new Map<string, MakingRowData>();
  for (const p of projects) {
    byKey.set(`project:${p.id}`, {
      kind: "project",
      id: p.id,
      href: `/projects/${p.slug}`,
      title: p.title,
      tagline: p.summary,
      image: p.cover,
      label: "Project",
      place: { label: p.category, href: `/projects?category=${encodeURIComponent(p.category)}` },
      tags: p.tags.slice(0, 3),
      author: p.owner,
      createdAt: p.createdAt,
      comments: p.commentCount,
      votes: p.upvoteCount,
      voted: p.upvoted,
    });
  }
  for (const p of posts) {
    byKey.set(`post:${p.id}`, {
      kind: "post",
      id: p.id,
      href: `/post/${p.id}`,
      title: p.title,
      tagline: excerpt(p.body, 140),
      image: p.images[0] ?? null,
      label: p.type === "showcase" ? "Showcase" : "Project update",
      place: { label: `c/${p.community.slug}`, href: `/c/${p.community.slug}` },
      tags: p.tags.slice(0, 3),
      author: p.author,
      createdAt: p.createdAt,
      comments: p.commentCount,
      votes: p.score,
      voted: p.myVote === 1,
    });
  }
  return refs.map((r) => byKey.get(`${r.kind}:${r.id}`)).filter((m): m is MakingRowData => !!m);
}

const DIVIDER: Record<"today" | "week", { after: string; none: string }> = {
  today: { after: "Earlier", none: "Nothing new today yet · Earlier makings" },
  week: { after: "Before this week", none: "Nothing new this week yet · Earlier makings" },
};

/** One page of the homepage: nine makings with a forum post, a gallery piece and a listing mixed in. */
export async function getHomePage({
  tab,
  page,
  viewerId,
}: {
  tab: HomeTab;
  page: number;
  viewerId: string | null;
}): Promise<{ items: HomeItem[]; nextPage: number | null }> {
  if (tab === "following" && !viewerId) return { items: [], nextPage: null };
  const top = await getTopMakings();
  const exclude = top.items.filter((t) => t.kind !== "gallery").map((t) => t.id);
  const excludeGallery = top.items.filter((t) => t.kind === "gallery").map((t) => t.id);
  const where = makingsWhere(tab, viewerId, exclude);
  const offset = page * HOME_PAGE_MAKINGS;
  const window = WINDOW[tab];

  const following = tab === "following";
  const [refs, windowCount, forum, gallery, directory] = await Promise.all([
    db.execute(sql`select m.kind, m.id from ${MAKINGS} where ${where} order by ${makingsOrder(tab, viewerId)}
      limit ${HOME_PAGE_MAKINGS + 1} offset ${offset}`) as unknown as Promise<{ kind: string; id: string }[]>,
    window
      ? (db.execute(sql`select count(*)::int as n from ${MAKINGS} where ${where} and m.created_at > now() - ${window}`) as unknown as Promise<
          { n: number }[]
        >).then((r) => Number(r[0]?.n ?? 0))
      : Promise.resolve(null),
    getFeed({
      feed: following ? "following" : "popular",
      types: FORUM_POST_TYPES,
      sort: following ? "new" : tab === "all" ? "top" : "hot",
      viewerId,
      offset: page,
      limit: 1,
    }).then((r) => r.posts[0] ?? null),
    listGallery({
      viewerId,
      sort: following ? "new" : tab === "all" ? "top" : "trending",
      excludeIds: excludeGallery,
      followedBy: following ? viewerId! : undefined,
      offset: page,
      limit: 1,
    }).then((r) => r.items[0] ?? null),
    following ? Promise.resolve(null) : listListings({ viewerId, sort: "popular", offset: page, limit: 1 }).then((r) => r.listings[0] ?? null),
  ]);

  const makings = await hydrateMakings(refs.slice(0, HOME_PAGE_MAKINGS), viewerId);
  const mixes: HomeItem[] = [];
  if (forum) mixes.push({ id: `forum:${forum.id}`, type: "forum", post: forum });
  if (gallery) mixes.push({ id: `gallery:${gallery.id}`, type: "gallery", item: gallery });
  if (directory) mixes.push({ id: `directory:${directory.id}`, type: "directory", listing: directory });

  const items: HomeItem[] = [];
  const divider = tab === "today" || tab === "week" ? DIVIDER[tab] : null;
  makings.forEach((m, i) => {
    const global = offset + i;
    if (divider && windowCount !== null && global === windowCount) {
      items.push({ id: `divider:${tab}`, type: "divider", label: windowCount === 0 ? divider.none : divider.after });
    }
    items.push({ id: `${m.kind}:${m.id}`, type: "making", making: m });
    // A forum post after the 3rd making, a gallery piece after the 6th, a listing after the 9th.
    if ((i + 1) % 3 === 0 && mixes.length) items.push(mixes.shift()!);
  });
  // A short last page still shows what was picked for it.
  items.push(...mixes);

  return { items, nextPage: refs.length > HOME_PAGE_MAKINGS ? page + 1 : null };
}

// ─── Top of the week (right column) ──────────────────────────────────────────

export type WeeklyTop = {
  projects: { id: string; href: string; title: string; image: Media | null; votes: number }[];
  gallery: { id: string; href: string; title: string; image: Media; votes: number; author: string }[];
  forum: { id: string; href: string; title: string; votes: number; comments: number; community: string }[];
  directory: { id: string; href: string; title: string; logoUrl: string | null; votes: number; tagline: string; category: ListingCategory }[];
};

/** For each section, the three things with the most votes this week (all-time votes break ties). */
export const getWeeklyTop = cache(async (): Promise<WeeklyTop> => {
  type Row = Record<string, unknown> & { id: string; total: number };
  const run = (q: SQL) => db.execute(q) as unknown as Promise<Row[]>;
  const [projects, gallery, forum, directory] = await Promise.all([
    run(sql`select p.id, p.slug, p.title, p.cover as image, p.upvote_count as total,
        (select count(*) from project_upvotes u where u.project_id = p.id and u.created_at > now() - ${WEEK})::int as week
      from projects p order by week desc, total desc, p.created_at desc limit 3`),
    run(sql`select g.id, g.title, g.media as image, g.like_count as total, u.display_name as author,
        (select count(*) from gallery_likes l where l.item_id = g.id and l.created_at > now() - ${WEEK})::int as week
      from gallery_items g join users u on u.id = g.author_id
      where (g.media ->> 'type') is distinct from 'video' or g.media ? 'thumbUrl'
      order by week desc, total desc, g.created_at desc limit 3`),
    run(sql`select po.id, po.title, po.score as total, po.comment_count as comments, c.slug as community,
        (select count(*) from post_votes v where v.post_id = po.id and v.value > 0 and v.created_at > now() - ${WEEK})::int as week
      from posts po join communities c on c.id = po.community_id
      where po.type in (${list(FORUM_POST_TYPES)})
      order by week desc, total desc, po.created_at desc limit 3`),
    run(sql`select l.id, l.slug, l.name as title, l.logo_url, l.tagline, l.category, l.upvote_count as total,
        (select count(*) from listing_upvotes u where u.listing_id = l.id and u.created_at > now() - ${WEEK})::int as week
      from listings l order by week desc, total desc, l.created_at desc limit 3`),
  ]);
  return {
    projects: projects.map((r) => ({ id: r.id, href: `/projects/${r.slug}`, title: String(r.title), image: (r.image as Media) ?? null, votes: Number(r.total) })),
    gallery: gallery.map((r) => ({ id: r.id, href: `/gallery/${r.id}`, title: String(r.title), image: r.image as Media, votes: Number(r.total), author: String(r.author) })),
    forum: forum.map((r) => ({
      id: r.id,
      href: `/post/${r.id}`,
      title: String(r.title),
      votes: Number(r.total),
      comments: Number(r.comments),
      community: String(r.community),
    })),
    directory: directory.map((r) => ({
      id: r.id,
      href: `/directory/${r.slug}`,
      title: String(r.title),
      logoUrl: (r.logo_url as string | null) ?? null,
      votes: Number(r.total),
      tagline: String(r.tagline),
      category: r.category as ListingCategory,
    })),
  };
});
