/**
 * Adds well-known Muslim apps and sites to the directory (Quran.com, Sunnah.com, Tarteel and others),
 * listed by an official "muslimbuilt" account. Works on any database, including Supabase, and never touches
 * anything else.
 *
 *   npm run db:apps              # add them, with logos (safe to run again: it only fills in what's missing)
 *   npm run db:apps -- --remove  # take them out again, logos included
 *   npm run db:apps -- --votes        # give each listing its starting upvotes (below); real votes add on top
 *   npm run db:apps -- --clear-votes  # take the starting upvotes off again, keeping real votes
 *
 * The curator account (scripts/curator.ts) has no password, so nobody can log in as it; admins can still edit or delete its listings.
 * Descriptions stick to what each app or organisation says about itself; there are no votes.
 * Logos are each app's own App Store icon (looked up by its App Store id, so the developer is the real one) or,
 * for the three without an app, the icon their website publishes. They're stored like an uploaded logo.
 */
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import type { ListingCategory } from "../src/db/schema";
import { processImage } from "../src/lib/media";
import { deleteObjects, objectKeyFromUrl } from "../src/lib/storage";
import { ensureLocalDb } from "./local-db.mjs";
import { ensureCurator, findCurator, removeCuratorIfUnused } from "./curator";

const remove = process.argv.includes("--remove");
const seedVotes = process.argv.includes("--votes");
const clearVotes = process.argv.includes("--clear-votes");

type App = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ListingCategory;
  website: string;
  location?: string;
  tags: string[];
  /** Where the logo comes from: the app's App Store id, or an image URL on the app's own website. */
  icon: { appStore: string } | { url: string };
  /** Starting upvotes, applied only with --votes; real votes add on top. */
  votes: number;
};

// In the order they should appear under "New": the first one is newest.
const APPS: App[] = [
  {
    slug: "quran-com",
    name: "Quran.com",
    tagline: "Read, listen to and study the Quran, with translations and tafsir",
    category: "product",
    website: "https://quran.com",
    tags: ["quran", "tafsir", "translation", "recitation"],
    icon: { appStore: "1118663303" },
    votes: 19,
    description:
      "Quran.com is run by Quran.Foundation, a US nonprofit whose mission is to make authentic Quranic resources available to everyone.\n\nThe website and the iOS and Android apps have the Arabic text, translations in many languages, recitations and tafsir. Quran.Foundation also publishes APIs for developers and supports a family of connected Quran apps.",
  },
  {
    slug: "sunnah-com",
    name: "Sunnah.com",
    tagline: "The major hadith collections, searchable in Arabic and English",
    category: "resource",
    website: "https://sunnah.com",
    tags: ["hadith", "sunnah", "reference"],
    icon: { url: "https://sunnah.com/images/fb_logo.png" },
    votes: 18,
    description:
      "Sunnah.com is one of the most widely used hadith resources online. It gives searchable access to the major hadith collections, in Arabic with English translations, with references for each narration.\n\nIt also offers an API for structured access, and several hadith apps are built on its content.",
  },
  {
    slug: "tarteel",
    name: "Tarteel",
    tagline: "AI that listens to your Quran recitation and points out mistakes",
    category: "product",
    website: "https://www.tarteel.ai",
    tags: ["quran", "hifz", "recitation", "ai"],
    icon: { appStore: "1391009396" },
    votes: 16,
    description:
      "Tarteel listens while you recite the Quran and flags words you missed or got wrong, which makes it a practical companion for memorising (hifz) and revising.\n\nIt is free to use, with premium features for mistake detection and memorisation.",
  },
  {
    slug: "muslim-pro",
    name: "Muslim Pro",
    tagline: "Prayer times, athan, Qibla and the Quran in one app",
    category: "product",
    website: "https://www.muslimpro.com",
    location: "Singapore",
    tags: ["prayer-times", "quran", "qibla", "athan"],
    icon: { appStore: "388389451" },
    votes: 15,
    description:
      "One of the longest-running Muslim apps, launched in 2010 by Bitsmedia in Singapore.\n\nIt brings together prayer times and athan alerts, a Qibla compass, the Quran with recitations and a halal places finder. Free to download, with an optional subscription that removes ads and adds Qalbox, its streaming service.",
  },
  {
    slug: "pillars",
    name: "Pillars",
    tagline: "An ad-free prayer times and Qibla app that respects your privacy",
    category: "product",
    website: "https://www.thepillarsapp.com",
    tags: ["prayer-times", "qibla", "privacy"],
    icon: { appStore: "1559086853" },
    votes: 14,
    description:
      "Pillars is a prayer times and Qibla app made by The Pillars Group, a Muslim-led team. It has no ads, it is built around privacy, and it runs on iPhone and Android.",
  },
  {
    slug: "quranly",
    name: "Quranly",
    tagline: "Build a daily Quran reading habit with goals, streaks and progress",
    category: "product",
    website: "https://quranly.app",
    tags: ["quran", "habits", "reading"],
    icon: { appStore: "1559233786" },
    votes: 13,
    description:
      "Quranly turns reading the Quran into a daily habit. Set a goal, keep a streak and see your progress in verses, pages, time and hasanat.\n\nVerses are shown one at a time with the Arabic, translation and transliteration together. Free, with optional subscriptions.",
  },
  {
    slug: "islamqa",
    name: "IslamQA",
    tagline: "Answers to questions about Islam, searchable in many languages",
    category: "resource",
    website: "https://islamqa.info",
    tags: ["fatwa", "fiqh", "reference"],
    icon: { appStore: "418870385" },
    votes: 12,
    description:
      "IslamQA (Islam Question & Answer) has published answers to people's questions about Islam since 1996, on worship, belief, family life, money and more. It was set up by, and runs under the general supervision of, Sheikh Muhammad Saalih al-Munajjid.\n\nThe answers are searchable on the website and in its apps, in over a dozen languages.",
  },
  {
    slug: "mawaqit",
    name: "MAWAQIT",
    tagline: "Prayer and iqamah times straight from your own masjid",
    category: "product",
    website: "https://mawaqit.net",
    tags: ["prayer-times", "masjid", "iqamah"],
    icon: { appStore: "1460522683" },
    votes: 11,
    description:
      "Each masjid sets its own prayer and iqamah times in MAWAQIT. The same times then appear on the masjid's screens and in the app on people's phones and watches, so you always know when the jama'ah starts at your local masjid.",
  },
  {
    slug: "athan-by-islamicfinder",
    name: "Athan by IslamicFinder",
    tagline: "Prayer times, Qibla finder, athan alarms and a Hijri calendar",
    category: "product",
    website: "https://www.islamicfinder.org",
    tags: ["prayer-times", "qibla", "athan", "hijri-calendar"],
    icon: { appStore: "505858403" },
    votes: 10,
    description:
      "The Athan app from IslamicFinder gives salah times for your location, a Qibla finder, athan alarms, Quran audio, duas and adhkar, and a Hijri calendar.\n\nFree, with in-app purchases.",
  },
  {
    slug: "al-quran-tafsir-by-word",
    name: "Al Quran (Tafsir & by Word)",
    tagline: "Word-by-word Quran study with tafsir, colour-coded tajweed and audio",
    category: "product",
    website: "https://gtaf.org",
    tags: ["quran", "tafsir", "word-by-word", "tajweed"],
    icon: { appStore: "1437038111" },
    votes: 9,
    description:
      "A free, ad-free Quran app from Greentech Apps Foundation.\n\nIt has word-by-word meanings and grammar, translations and tafsir in dozens of languages, colour-coded tajweed and recitations. The same team makes a free hadith collection app.",
  },
  {
    slug: "islam360",
    name: "Islam360",
    tagline: "Search the Quran and hadith by word or topic, in English and Urdu",
    category: "product",
    website: "https://theislam360.com",
    tags: ["quran", "hadith", "search", "urdu"],
    icon: { appStore: "1006098149" },
    votes: 8,
    description:
      "Islam360 lets you search Quran translations by word in English, Urdu, Roman Urdu or Hindi, browse by topic and look up Arabic root words.\n\nIt includes the major hadith collections with grading and references, and many Urdu translations of the Quran.",
  },
  {
    slug: "zoya",
    name: "Zoya",
    tagline: "Check whether a stock is halal and build a Shariah-compliant portfolio",
    category: "product",
    website: "https://zoya.finance",
    tags: ["halal-investing", "finance", "stocks"],
    icon: { appStore: "1447547610" },
    votes: 7,
    description:
      "Zoya screens stocks for Shariah compliance, so you can check a company before you invest and keep an eye on your portfolio over time.",
  },
  {
    slug: "wahed",
    name: "Wahed",
    tagline: "Halal investing with ready-made, Shariah-screened portfolios",
    category: "product",
    website: "https://www.wahed.com",
    tags: ["halal-investing", "finance"],
    icon: { appStore: "1440724971" },
    votes: 6,
    description:
      "Wahed is a halal investment platform. Its portfolios are Shariah-screened and leave out sectors such as alcohol, gambling and tobacco.\n\nIt is available in a number of countries; check the website for yours.",
  },
  {
    slug: "launchgood",
    name: "LaunchGood",
    tagline: "Crowdfunding for Muslim causes, from local projects to global relief",
    category: "product",
    website: "https://www.launchgood.com",
    tags: ["crowdfunding", "charity", "ramadan"],
    icon: { appStore: "1113616843" },
    votes: 5,
    description:
      "LaunchGood is a crowdfunding platform for Muslim communities worldwide, with campaigns for masjids, education, emergency relief and creative projects.\n\nIts Ramadan Challenge lets donors choose causes and give automatically on every night of Ramadan.",
  },
  {
    slug: "zabihah",
    name: "Zabihah",
    tagline: "Find halal restaurants, masjids and markets near you",
    category: "product",
    website: "https://www.zabihah.com",
    tags: ["halal-food", "restaurants", "masjid"],
    icon: { appStore: "325383348" },
    votes: 5,
    description:
      "Zabihah has been a halal restaurant guide since 1998 and now lists tens of thousands of places around the world.\n\nRestaurants are marked fully or partially halal, and diners can rate places, review dishes and flag disputed claims. The app also maps masjids and halal markets.",
  },
  {
    slug: "bayyinah-tv",
    name: "Bayyinah TV",
    tagline: "In-depth Quran study and Arabic lessons from Nouman Ali Khan",
    category: "product",
    website: "https://bayyinah.tv",
    tags: ["quran", "arabic", "courses", "video"],
    icon: { appStore: "1530635769" },
    votes: 4,
    description:
      "Bayyinah TV is the video platform of Bayyinah, the Quran and Arabic institute founded by Nouman Ali Khan.\n\nIt has structured Arabic courses, in-depth Quran studies and a concise commentary on every surah. Paid subscription.",
  },
  {
    slug: "muslim-central",
    name: "Muslim Central",
    tagline: "Free Islamic lectures and podcasts from over a hundred speakers",
    category: "resource",
    website: "https://muslimcentral.com",
    tags: ["lectures", "podcasts", "audio"],
    icon: { url: "https://muslimcentral.com/pwa-512x512.png" },
    votes: 3,
    description:
      "Muslim Central publishes Islamic lectures, interviews and talks as free podcasts, from more than a hundred speakers and shows.\n\nListen on its website and apps, or in any podcast player.",
  },
  {
    slug: "quranic",
    name: "Quranic",
    tagline: "Learn to understand the Quran's Arabic, starting with its most common words",
    category: "product",
    website: "https://getquranic.com",
    tags: ["arabic", "quran", "language-learning"],
    icon: { appStore: "1381145375" },
    votes: 2,
    description:
      "Quranic teaches Quranic Arabic in short lessons. It starts with the words that come up most often in the Quran, uses spaced repetition so they stick, and draws its exercises from real verses.\n\nFree, with optional in-app purchases.",
  },
];

// Listed once, since dropped: a normal run removes them if they're still there.
const RETIRED = ["muzz", "yaqeen-institute", "seekersguidance"];

// The same limits the submit form enforces, so every listing could have been typed in by hand.
for (const a of APPS) {
  if (a.name.length < 2 || a.name.length > 80) throw new Error(`${a.slug}: name must be 2-80 characters`);
  if (a.tagline.length < 10 || a.tagline.length > 140) throw new Error(`${a.slug}: tagline must be 10-140 characters`);
  if (a.tags.length > 8 || a.tags.some((t) => !/^[a-z0-9-]{1,32}$/.test(t))) throw new Error(`${a.slug}: bad tags`);
}
if (new Set(APPS.map((a) => a.slug)).size !== APPS.length) throw new Error("Duplicate slugs");

const UA = "Mozilla/5.0 (compatible; muslimbuilt-directory/1.0)";
const MAX_ICON_BYTES = 5 * 1024 * 1024;

/** Finds each app's 512px icon on the App Store, in one request. */
async function appStoreIcons(ids: string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const res = await fetch(`https://itunes.apple.com/lookup?id=${ids.join(",")}&country=us`, {
    headers: { "user-agent": UA },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`App Store lookup failed (${res.status})`);
  const body = (await res.json()) as { results: { trackId: number; artworkUrl512?: string }[] };
  return new Map(body.results.filter((r) => r.artworkUrl512).map((r) => [String(r.trackId), r.artworkUrl512!]));
}

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
  if (!res.headers.get("content-type")?.startsWith("image/")) throw new Error(`not an image (${new URL(url).host})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_ICON_BYTES) throw new Error("image too large");
  return buf;
}

/** Deletes the curator's listings with these addresses, anyone's saves of them, and their logo files. */
async function removeListings(ownerId: string, slugs: string[]) {
  if (!slugs.length) return [];
  const gone = await db
    .delete(listings)
    .where(and(eq(listings.ownerId, ownerId), inArray(listings.slug, slugs)))
    .returning({ slug: listings.slug, logoUrl: listings.logoUrl });
  // Upvotes go with the listings; saves point at them loosely, so clear those too.
  await db.delete(schema.saves).where(
    and(eq(schema.saves.targetType, "listing"), sql`${schema.saves.targetId} not in (select ${listings.id} from ${listings})`),
  );
  // Files last: if storage fails, the listings are still gone and only unused files are left behind.
  await deleteObjects(gone.map((g) => (g.logoUrl ? objectKeyFromUrl(g.logoUrl) : null)).filter((key): key is string => !!key));
  return gone.map((g) => g.slug);
}

/** Sets each listing's starting upvotes (or clears them) and recounts its total: real votes plus the starting ones. */
async function setStartingVotes(ownerId: string, clear: boolean) {
  let n = 0;
  for (const a of APPS) {
    const seeded = clear ? 0 : a.votes;
    const done = await db
      .update(listings)
      .set({
        seededUpvotes: seeded,
        upvoteCount: sql`(select count(*) from ${schema.listingUpvotes} where ${schema.listingUpvotes.listingId} = ${listings.id})::int + ${seeded}`,
      })
      .where(and(eq(listings.ownerId, ownerId), eq(listings.slug, a.slug)))
      .returning({ id: listings.id });
    n += done.length;
  }
  return n;
}

/** Gives the curator's listings that have no logo yet their app's icon. Returns how many it added. */
async function addLogos(ownerId: string) {
  const missing = await db
    .select({ id: listings.id, slug: listings.slug })
    .from(listings)
    .where(and(eq(listings.ownerId, ownerId), isNull(listings.logoUrl), inArray(listings.slug, APPS.map((a) => a.slug))));
  if (!missing.length) return 0;
  const apps = new Map(APPS.map((a) => [a.slug, a]));
  const art = await appStoreIcons(
    missing.flatMap(({ slug }) => {
      const icon = apps.get(slug)!.icon;
      return "appStore" in icon ? [icon.appStore] : [];
    }),
  );
  let added = 0;
  for (const { id, slug } of missing) {
    const icon = apps.get(slug)!.icon;
    const url = "appStore" in icon ? art.get(icon.appStore) : icon.url;
    try {
      if (!url) throw new Error("not found on the App Store");
      const logo = await processImage(await download(url), "logo", ownerId);
      await db.update(listings).set({ logoUrl: logo.url }).where(eq(listings.id, id));
      added++;
    } catch (err) {
      console.log(`No logo for ${slug}: ${err instanceof Error ? err.message : err}`);
    }
  }
  return added;
}

const stop = await ensureLocalDb({ quiet: true });
const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 2, onnotice: () => {} });
const db = drizzle(client, { schema });
const { listings } = schema;

try {
  const curatorId = await findCurator(db);

  if (remove) {
    if (!curatorId) {
      console.log("Nothing to remove: the curator account isn't there.");
    } else {
      const gone = await removeListings(curatorId, [...APPS.map((a) => a.slug), ...RETIRED]);
      console.log(`Removed ${gone.length} listing${gone.length === 1 ? "" : "s"}.`);
      await removeCuratorIfUnused(db, curatorId);
    }
  } else {
    const curator = await ensureCurator(db);

    const now = Date.now();
    const added = await db
      .insert(listings)
      .values(
        APPS.map((a, i) => {
          const at = new Date(now - i * 60_000);
          return {
            slug: a.slug,
            ownerId: curator,
            name: a.name,
            tagline: a.tagline,
            description: a.description,
            category: a.category,
            website: a.website,
            location: a.location ?? null,
            tags: a.tags,
            createdAt: at,
            updatedAt: at,
          };
        }),
      )
      .onConflictDoNothing({ target: listings.slug })
      .returning({ slug: listings.slug });

    const addedSlugs = new Set(added.map((r) => r.slug));
    const skipped = APPS.filter((a) => !addedSlugs.has(a.slug)).map((a) => a.slug);
    console.log(`Added ${added.length} listing${added.length === 1 ? "" : "s"}.`);
    if (skipped.length) {
      const owners = await db
        .select({ slug: listings.slug, ownerId: listings.ownerId })
        .from(listings)
        .where(inArray(listings.slug, skipped));
      const ours = owners.filter((o) => o.ownerId === curator).map((o) => o.slug);
      const theirs = owners.filter((o) => o.ownerId !== curator).map((o) => o.slug);
      if (ours.length) console.log(`Already listed: ${ours.join(", ")}`);
      if (theirs.length) console.log(`Skipped, because someone else's listing already uses the address: ${theirs.join(", ")}`);
    }
    const retired = await removeListings(curator, RETIRED);
    if (retired.length) console.log(`Removed ${retired.length} dropped listing${retired.length === 1 ? "" : "s"}: ${retired.join(", ")}`);
    const logos = await addLogos(curator);
    if (logos) console.log(`Added ${logos} logo${logos === 1 ? "" : "s"}.`);
    if (seedVotes || clearVotes) {
      const n = await setStartingVotes(curator, clearVotes);
      console.log(clearVotes ? `Cleared the starting upvotes on ${n} listings.` : `Set the starting upvotes on ${n} listings.`);
    }
  }
} finally {
  await client.end();
  await stop?.();
}
