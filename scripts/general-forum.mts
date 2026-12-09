/**
 * Adds c/general, the forum for anything that doesn't fit another one. It's run by the official @muslimbuilt
 * account (scripts/curator.ts), with the muslimbuilt crane as its icon and a skyline banner (forum-art.ts).
 * Works on any database, including Supabase, and never touches anything else.
 *
 *   npm run db:general              # add it (safe to run again: it only fills in what's missing)
 *   npm run db:general -- --remove  # take it out again, pictures included, if nobody has posted in it
 *
 * The icon and banner are rendered here and stored like uploads from the forum's settings page, so the
 * moderators can change them there like any other forum's.
 */
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import sharp from "sharp";
import * as schema from "../src/db/schema";
import { processImage } from "../src/lib/media";
import { deleteObjects, objectKeyFromUrl } from "../src/lib/storage";
import { ensureCurator, findCurator, removeCuratorIfUnused } from "./curator";
import { forumBanner, forumIcon } from "./forum-art";
import { ensureLocalDb } from "./local-db.mjs";

const remove = process.argv.includes("--remove");

const GENERAL = {
  slug: "general",
  name: "General",
  description:
    "Anything that doesn't fit another forum: introduce yourself, ask a question, share news or start a conversation with other Muslim makers.",
  // Near-black, like the app's buttons; it also fills the header while the banner loads.
  color: "#171717",
  rules: [
    { title: "Adab first", description: "Disagree with ideas, never people. Be generous and assume good intent." },
    { title: "Try a topic forum first", description: "If a post fits Photography, Programming or another forum, post it there." },
    { title: "Keep it halal", description: "Nothing explicit, hateful or mocking of the deen." },
    { title: "No spam", description: "Sharing what you made is welcome; repeated ads and bare links are not." },
  ],
};

const stop = await ensureLocalDb({ quiet: true });
const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 2, onnotice: () => {} });
const db = drizzle(client, { schema });
const { communities, communityMembers, posts } = schema;

/** Renders the forum's icon or banner and stores it the way an upload from its settings page would be. */
async function picture(svg: string, kind: "logo" | "cover", ownerId: string) {
  return (await processImage(await sharp(Buffer.from(svg)).png().toBuffer(), kind, ownerId)).url;
}

try {
  const curatorId = await findCurator(db);
  const [forum] = await db
    .select({ id: communities.id, createdBy: communities.createdBy, iconUrl: communities.iconUrl, bannerUrl: communities.bannerUrl })
    .from(communities)
    .where(eq(communities.slug, GENERAL.slug));

  if (remove) {
    if (!forum) {
      console.log(`Nothing to remove: there's no c/${GENERAL.slug}.`);
    } else if (!curatorId || forum.createdBy !== curatorId) {
      console.log(`Left c/${GENERAL.slug} alone: it isn't the one this script made.`);
    } else {
      const [{ n }] = await db.select({ n: count() }).from(posts).where(eq(posts.communityId, forum.id));
      if (n > 0) {
        console.log(`Left c/${GENERAL.slug} alone: it has ${n} post${n === 1 ? "" : "s"}, and removing it would delete them.`);
      } else {
        await db.delete(communities).where(eq(communities.id, forum.id)); // memberships go with it
        // Its pictures, if they're still in our storage (banners also have a thumbnail).
        const keys = [forum.iconUrl, forum.bannerUrl]
          .map((url) => (url ? objectKeyFromUrl(url) : null))
          .filter((key): key is string => !!key)
          .flatMap((key) => [key, key.replace(/\.webp$/, "_t.webp")]);
        await deleteObjects(keys);
        console.log(`Removed c/${GENERAL.slug}.`);
        await removeCuratorIfUnused(db, curatorId);
      }
    }
  } else {
    const curator = await ensureCurator(db);
    if (forum && forum.createdBy !== curator) {
      throw new Error(`c/${GENERAL.slug} already exists and isn't the curator's; not changing it.`);
    }

    let id = forum?.id;
    if (!id) {
      id = await db.transaction(async (tx) => {
        const [row] = await tx
          .insert(communities)
          .values({ ...GENERAL, createdBy: curator, memberCount: 1 })
          .returning({ id: communities.id });
        await tx.insert(communityMembers).values({ communityId: row!.id, userId: curator, role: "moderator" });
        return row!.id;
      });
      console.log(`Added c/${GENERAL.slug}, moderated by the curator account.`);
    } else {
      console.log(`c/${GENERAL.slug} is already there.`);
    }

    // Fill in whichever picture is missing (a moderator's own upload is kept).
    if (!forum?.iconUrl || !forum?.bannerUrl) {
      const iconUrl = forum?.iconUrl ?? (await picture(forumIcon(GENERAL.slug, GENERAL.color)!, "logo", curator));
      const bannerUrl = forum?.bannerUrl ?? (await picture(forumBanner(GENERAL.slug, GENERAL.color, 4200)!, "cover", curator));
      await db.update(communities).set({ iconUrl, bannerUrl }).where(eq(communities.id, id));
      console.log("Added its icon and banner.");
    }
  }
} finally {
  await client.end();
  await stop?.();
}
