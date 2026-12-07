import "server-only";
import { desc, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { communities, galleryItems, listings, opportunities, projects } from "@/db/schema";
import { listCollabs } from "./collabs";
import { listCommunities } from "./communities";
import { listGallery } from "./gallery";
import { listListings } from "./listings";
import { listOpportunities } from "./opportunities";
import { searchPosts } from "./posts";
import { listProjects } from "./projects";
import { likePattern } from "./shared";
import { searchUsers } from "./users";

export const SEARCH_TYPES = [
  "all",
  "posts",
  "gallery",
  "directory",
  "projects",
  "people",
  "communities",
  "opportunities",
  "collaborations",
] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];

/** Full search results page. A query starting with `#` searches tags. */
export async function searchAll(rawQuery: string, viewerId: string | null, type: SearchType = "all") {
  const isTag = rawQuery.trim().startsWith("#");
  const term = rawQuery.trim().replace(/^#/, "").trim();
  const tag = isTag ? term.toLowerCase() : undefined;
  const q = isTag ? undefined : term;
  const want = (t: SearchType) => type === "all" || type === t;
  const n = type === "all" ? 6 : 40;

  const [posts, gallery, directory, projects, people, comms, opps, collabs] = await Promise.all([
    want("posts") ? searchPosts(q ?? "", viewerId, { tag, limit: n }) : [],
    want("gallery") ? listGallery({ viewerId, q, tag, limit: type === "all" ? 8 : 40, sort: "top" }).then((r) => r.items) : [],
    want("directory") ? listListings({ viewerId, q, tag, limit: n }).then((r) => r.listings) : [],
    want("projects") ? listProjects({ viewerId, q, tag, limit: n }).then((r) => r.projects) : [],
    want("people") && q ? searchUsers(q, n, viewerId) : [],
    want("communities") && q ? listCommunities({ viewerId, q, limit: n }) : [],
    want("opportunities") && q ? listOpportunities({ viewerId, q, limit: n }).then((r) => r.opportunities) : [],
    want("collaborations") && q ? listCollabs({ viewerId, q, limit: n }).then((r) => r.collabs) : [],
  ]);

  return { term, isTag, posts, gallery, directory, projects, people, communities: comms, opportunities: opps, collabs };
}

/** Lightweight typeahead suggestions for the header search box. */
export async function suggest(q: string) {
  const p = likePattern(q);
  const [people, comms, lists, projs, art, opps] = await Promise.all([
    searchUsers(q, 3),
    db
      .select({ slug: communities.slug, name: communities.name, iconUrl: communities.iconUrl, color: communities.color })
      .from(communities)
      .where(ilike(communities.name, p))
      .orderBy(desc(communities.memberCount))
      .limit(3),
    db
      .select({ slug: listings.slug, name: listings.name, logoUrl: listings.logoUrl, tagline: listings.tagline })
      .from(listings)
      .where(or(ilike(listings.name, p), ilike(listings.tagline, p)))
      .orderBy(desc(listings.upvoteCount))
      .limit(3),
    db
      .select({ slug: projects.slug, title: projects.title, cover: projects.cover })
      .from(projects)
      .where(ilike(projects.title, p))
      .orderBy(desc(projects.saveCount))
      .limit(3),
    db
      .select({ id: galleryItems.id, title: galleryItems.title, media: galleryItems.media })
      .from(galleryItems)
      .where(or(ilike(galleryItems.title, p), sql`exists(select 1 from unnest(${galleryItems.tags}) t where t ilike ${p})`))
      .orderBy(desc(galleryItems.likeCount))
      .limit(4),
    db
      .select({ slug: opportunities.slug, title: opportunities.title, organization: opportunities.organization })
      .from(opportunities)
      .where(or(ilike(opportunities.title, p), ilike(opportunities.organization, p)))
      .limit(2),
  ]);
  return { people, communities: comms, listings: lists, projects: projs, gallery: art, opportunities: opps };
}
export type Suggestions = Awaited<ReturnType<typeof suggest>>;
