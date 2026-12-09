"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { LISTING_CATEGORIES, listings, listingUpvotes, saves } from "@/db/schema";
import { getViewer, requireViewer } from "@/lib/auth";
import { listListings } from "@/lib/queries/listings";
import { uniqueSlug } from "@/lib/slug";
import { limitCreate } from "@/lib/rate-limit";
import {
  fail,
  mediaSchema,
  optionalUrl,
  ownMediaUrl,
  socialLinksSchema,
  tagsField,
  validate,
  type ActionResult,
} from "@/lib/validation";

const listingSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  tagline: z.string().trim().min(10, "Describe it in one line (10+ characters)").max(140),
  description: z.string().trim().max(10000).default(""),
  category: z.enum(LISTING_CATEGORIES, { error: "Choose a category" }),
  logoUrl: ownMediaUrl,
  cover: mediaSchema.nullable().optional(),
  website: optionalUrl,
  links: socialLinksSchema,
  location: z.string().trim().max(80).optional().default(""),
  tags: tagsField,
});

export async function createListing(input: z.input<typeof listingSchema>): Promise<ActionResult> {
  const viewer = await requireViewer("/directory/submit");
  const v = validate(listingSchema, input);
  if (!v.ok) return v;
  const limited = await limitCreate("listing", viewer.id);
  if (!limited.ok) return fail(limited.message);
  const d = v.data;
  const slug = await uniqueSlug(listings, listings.slug, d.name);
  await db.insert(listings).values({
    slug,
    ownerId: viewer.id,
    name: d.name,
    tagline: d.tagline,
    description: d.description,
    category: d.category,
    logoUrl: d.logoUrl,
    cover: d.cover ?? null,
    website: d.website,
    links: d.links,
    location: d.location || null,
    tags: d.tags,
  });
  revalidatePath("/", "layout");
  return { ok: true, url: `/directory/${slug}` };
}

async function ownListing(id: string) {
  const viewer = await requireViewer();
  const [l] = await db.select({ ownerId: listings.ownerId, slug: listings.slug }).from(listings).where(eq(listings.id, id));
  if (!l) return { error: "That listing no longer exists." } as const;
  if (l.ownerId !== viewer.id && viewer.role !== "admin") return { error: "You can only manage your own listings." } as const;
  return { viewer, listing: l } as const;
}

export async function updateListing(id: string, input: z.input<typeof listingSchema>): Promise<ActionResult> {
  const own = await ownListing(id);
  if ("error" in own) return fail(own.error!);
  const v = validate(listingSchema, input);
  if (!v.ok) return v;
  const d = v.data;
  await db
    .update(listings)
    .set({
      name: d.name,
      tagline: d.tagline,
      description: d.description,
      category: d.category,
      logoUrl: d.logoUrl,
      cover: d.cover ?? null,
      website: d.website,
      links: d.links,
      location: d.location || null,
      tags: d.tags,
      updatedAt: new Date(),
    })
    .where(eq(listings.id, id));
  revalidatePath("/", "layout");
  return { ok: true, url: `/directory/${own.listing.slug}` };
}

export async function deleteListing(id: string): Promise<ActionResult> {
  const own = await ownListing(id);
  if ("error" in own) return fail(own.error!);
  await db.transaction(async (tx) => {
    await tx.delete(saves).where(and(eq(saves.targetType, "listing"), eq(saves.targetId, id)));
    await tx.delete(listings).where(eq(listings.id, id));
  });
  revalidatePath("/", "layout");
  return { ok: true, url: "/directory/mine" };
}

export async function toggleListingUpvote(id: string): Promise<ActionResult<{ upvoted: boolean; count: number }>> {
  const viewer = await getViewer();
  if (!viewer) return fail("Log in to like.");
  const [l] = await db.select({ id: listings.id }).from(listings).where(eq(listings.id, id));
  if (!l) return fail("That listing no longer exists.");
  const removed = await db
    .delete(listingUpvotes)
    .where(and(eq(listingUpvotes.listingId, id), eq(listingUpvotes.userId, viewer.id)))
    .returning();
  if (!removed.length) await db.insert(listingUpvotes).values({ listingId: id, userId: viewer.id }).onConflictDoNothing();
  const [row] = await db
    .update(listings)
    // Real votes plus any seeded starting votes (see listings.seededUpvotes).
    .set({ upvoteCount: sql`(select count(*) from ${listingUpvotes} where ${listingUpvotes.listingId} = ${id})::int + ${listings.seededUpvotes}` })
    .where(eq(listings.id, id))
    .returning({ count: listings.upvoteCount });
  return { ok: true, data: { upvoted: !removed.length, count: row!.count } };
}

/** Curation: only admins can feature listings. */
export async function setListingFeatured(id: string, featured: boolean): Promise<ActionResult> {
  const viewer = await requireViewer();
  if (viewer.role !== "admin") return fail("Only muslimbuilt curators can feature listings.");
  await db.update(listings).set({ featured }).where(eq(listings.id, id));
  refresh();
  return { ok: true };
}

const loadSchema = z.object({
  category: z.enum(LISTING_CATEGORIES).optional(),
  q: z.string().max(100).optional(),
  tag: z.string().max(40).optional(),
  sort: z.enum(["popular", "new", "featured"]).optional(),
  offset: z.number().int().min(0).max(10000),
});

export async function loadListings(input: z.input<typeof loadSchema>) {
  const parsed = loadSchema.safeParse(input);
  if (!parsed.success) return { listings: [], nextOffset: null };
  const viewer = await getViewer();
  return listListings({ ...parsed.data, viewerId: viewer?.id ?? null });
}
