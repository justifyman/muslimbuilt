/**
 * Seeds muslimbuilt with demo content so a fresh install has something to explore.
 * All people, organisations and products are fictional; artwork is generated.
 *
 *   npm run db:seed            # seeds only if the database is empty
 *   npm run db:seed -- --reset # wipes all content first
 *
 * Every seeded account uses the password "muslimbuilt-demo".
 */
import { randomBytes } from "node:crypto";
import { rm } from "node:fs/promises";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import sharp from "sharp";
import * as schema from "../src/db/schema";
import type { Media } from "../src/db/schema";
import { hashPassword } from "../src/lib/password";
import { processImage } from "../src/lib/media";
import { UPLOAD_DIR, storageDriver } from "../src/lib/storage";
import { ensureLocalDb } from "./local-db.mjs";
import { runMigrations } from "./migrate.mjs";
import * as art from "./seed-art";

const P = art.PALETTES;
const DEMO_PASSWORD = "muslimbuilt-demo";
const reset = process.argv.includes("--reset");

// Demo accounts share a published password and one of them is an admin, so a
// database that isn't the local embedded one gets them only on request, and
// then with random passwords and no admin.
// Judged by the address too: LOCAL_PG=1 left in place next to a hosted DATABASE_URL must not count as local.
const dbHost = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {
    return "";
  }
})();
const remote = process.env.LOCAL_PG !== "1" || !["localhost", "127.0.0.1", "::1", "[::1]"].includes(dbHost);
if (remote && !process.argv.includes("--allow-remote")) {
  console.error(
    "[seed] Refusing to seed a database that is not the local one (DATABASE_URL points elsewhere, or LOCAL_PG is not 1).\n" +
      "       Demo content is for local development. To add it anyway, with locked demo accounts\n" +
      "       (random passwords, no admin), run: npm run db:seed -- --allow-remote",
  );
  process.exit(1);
}

const stop = await ensureLocalDb({ quiet: true });
await runMigrations();
const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 4, onnotice: () => {} });
const db = drizzle(client, { schema });

const days = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000);
const hours = (n: number) => new Date(Date.now() - n * 3600 * 1000);
const future = (n: number) => new Date(Date.now() + n * 24 * 3600 * 1000);

async function render(svgText: string, ownerId: string, kind: "avatar" | "logo" | "cover" | "media"): Promise<Media> {
  const png = await sharp(Buffer.from(svgText)).png().toBuffer();
  return processImage(png, kind, ownerId);
}

try {
  const [{ n }] = await client`select count(*)::int as n from users`;
  if (n > 0 && !reset) {
    console.log(`[seed] Database already has ${n} users — skipping. Use \`npm run db:seed -- --reset\` to start over.`);
    process.exit(0);
  }
  if (reset) {
    console.log("[seed] Resetting content…");
    await client`truncate users, communities, posts, comments, listings, gallery_items, projects, collaborations, opportunities, notifications, saves, collections restart identity cascade`;
    // Local uploads are keyed by owner id, so the old files would be orphaned.
    if (storageDriver() === "local") await rm(UPLOAD_DIR, { recursive: true, force: true });
  }

  // ─── People ────────────────────────────────────────────────────────────────
  console.log("[seed] Creating people…");
  const hash = await hashPassword(remote ? randomBytes(32).toString("base64url") : DEMO_PASSWORD);
  const people = [
    { username: "amina", displayName: "Amina Yusuf", headline: "Brand designer & calligrapher", location: "London, UK", palette: P.lapis, role: "admin" as const,
      bio: "I design identities for mission-driven brands and teach modern Arabic calligraphy on weekends. Curator at muslimbuilt.",
      skills: ["Branding", "Arabic calligraphy", "Logo design", "Typography"], interests: ["Graphic Design", "Calligraphy", "Typography", "Islamic Art"] },
    { username: "yusuf_r", displayName: "Yusuf Rahman", headline: "Architect · heritage & adaptive reuse", location: "Istanbul, Türkiye", palette: P.terracotta,
      bio: "Architect working on the restoration of Ottoman-era structures. Interested in how sacred spaces can be sustainable.",
      skills: ["Architecture", "3D modelling", "Research"], interests: ["Architecture", "Interior Design", "Research"] },
    { username: "sarahaddad", displayName: "Sara Haddad", headline: "Documentary photographer", location: "Amman, Jordan", palette: P.sand,
      bio: "Photographing everyday faith and the quiet moments in between. Available for editorial commissions.",
      skills: ["Photography", "Photo editing", "Storytelling"], interests: ["Photography", "Film & Video", "Journalism"] },
    { username: "ibrahimd", displayName: "Ibrahim Diallo", headline: "Software engineer · open source", location: "Dakar, Senegal", palette: P.emerald,
      bio: "Backend engineer by day, building tools for Muslim communities by night. Maintainer of a few small open-source libraries.",
      skills: ["Backend", "Mobile apps", "Frontend"], interests: ["Software Engineering", "Web Development", "Data & AI"] },
    { username: "laylak", displayName: "Layla Karim", headline: "Children's book illustrator", location: "Toronto, Canada", palette: P.rose,
      bio: "Illustrating stories where Muslim kids get to be the heroes. Currently working on my third picture book.",
      skills: ["Illustration", "Storytelling", "Teaching"], interests: ["Illustration", "Writing", "Education"] },
    { username: "omarf", displayName: "Omar Farouk", headline: "Filmmaker & editor", location: "Cairo, Egypt", palette: P.night,
      bio: "Short films, documentaries and the occasional music-free commercial. Looking for collaborators on a desert road movie.",
      skills: ["Cinematography", "Video editing", "Storytelling"], interests: ["Film & Video", "Writing", "Animation & Motion"] },
    { username: "hana_writes", displayName: "Hana Mansoor", headline: "Poet & essayist", location: "Kuala Lumpur, Malaysia", palette: P.plum,
      bio: "Writing about migration, memory and the many languages of home. Editor at a small literary zine.",
      skills: ["Copywriting", "Translation", "Storytelling"], interests: ["Writing", "Poetry", "Journalism"] },
    { username: "bilal", displayName: "Bilal Ahmed", headline: "Product designer · fintech", location: "Lahore, Pakistan", palette: P.sea,
      bio: "Designing ethical financial products. I care about accessible interfaces and clear language.",
      skills: ["Figma", "UX research", "Product strategy"], interests: ["UI/UX", "Product Design", "Entrepreneurship"] },
    { username: "maryam_s", displayName: "Maryam Siddiqui", headline: "Climate researcher · PhD candidate", location: "Boston, USA", palette: P.teal,
      bio: "Researching passive cooling in hot climates — and what traditional architecture already knew about it.",
      skills: ["Research", "Machine learning", "Public speaking"], interests: ["Research", "Science & Engineering", "Architecture"] },
    { username: "zayd", displayName: "Zayd Okafor", headline: "Founder · community commerce", location: "Lagos, Nigeria", palette: P.saffron,
      bio: "Building a marketplace for Muslim makers across West Africa. Ex-consultant, current optimist.",
      skills: ["Fundraising", "Marketing", "Product strategy"], interests: ["Entrepreneurship", "Marketing", "Crafts"] },
    { username: "fatimazahra", displayName: "Fatima Zahra Benali", headline: "Interior architect · zellige obsessive", location: "Casablanca, Morocco", palette: P.teal,
      bio: "Bringing Moroccan craft into contemporary interiors. I collaborate with maalems on every project.",
      skills: ["Architecture", "Geometric patterns", "3D modelling"], interests: ["Interior Design", "Architecture", "Crafts", "Islamic Art"] },
    { username: "khalidnoor", displayName: "Khalid Noor", headline: "3D & motion designer", location: "Dubai, UAE", palette: P.night,
      bio: "Motion graphics, 3D and generative experiments. Turning geometry into movement.",
      skills: ["Motion graphics", "3D modelling", "Geometric patterns"], interests: ["Animation & Motion", "3D", "Graphic Design"] },
    { username: "nadia", displayName: "Nadia Rahimi", headline: "Type design student", location: "Berlin, Germany", palette: P.lapis,
      bio: "MA student in type design. Drawing a bilingual Latin–Arabic type family for my thesis.",
      skills: ["Typography", "Arabic calligraphy", "Figma"], interests: ["Typography", "Calligraphy", "Graphic Design"] },
    { username: "tariq", displayName: "Tariq Hussain", headline: "Indie game developer", location: "Manchester, UK", palette: P.emerald,
      bio: "Making small, thoughtful games. My current project is a puzzle game built on Islamic geometric tilings.",
      skills: ["Frontend", "Backend", "3D modelling"], interests: ["Game Development", "Software Engineering", "Islamic Art"] },
  ];

  const users: Record<string, { id: string; displayName: string }> = {};
  for (const [i, p] of people.entries()) {
    const [u] = await db
      .insert(schema.users)
      .values({
        email: `${p.username}@demo.muslimbuilt.local`,
        passwordHash: hash,
        username: p.username,
        displayName: p.displayName,
        headline: p.headline,
        bio: p.bio,
        location: p.location,
        skills: p.skills,
        interests: p.interests,
        role: "role" in p && !remote ? p.role : "member",
        onboarded: true,
        website: i % 3 === 0 ? `https://${p.username}.example.com` : null,
        links: i % 2 === 0 ? { instagram: `https://instagram.com/${p.username}` } : { linkedin: `https://linkedin.com/in/${p.username}` },
        createdAt: days(120 - i * 5),
      })
      .returning({ id: schema.users.id, displayName: schema.users.displayName });
    users[p.username] = u!;
    const av = await render(art.avatar(p.palette, i + 11), u!.id, "avatar");
    const cover = await render(i % 2 ? art.dunes(p.palette, 1800, 500, i + 3) : art.starLattice(p.palette, 1800, 500, i + 3), u!.id, "cover");
    await db.update(schema.users).set({ avatarUrl: av.url, coverUrl: cover.url }).where(sql`id = ${u!.id}`);
  }
  const U = (name: string) => users[name]!.id;

  // ─── Communities ───────────────────────────────────────────────────────────
  console.log("[seed] Creating communities…");
  const communityDefs = [
    { slug: "graphic-design", name: "Graphic Design", category: "Graphic Design", color: "#2f4fd1", palette: P.lapis, mod: "amina",
      description: "Branding, posters, layouts and visual identity. Share work, ask for critique, talk process." },
    { slug: "photography", name: "Photography", category: "Photography", color: "#b45309", palette: P.sand, mod: "sarahaddad",
      description: "Street, documentary, portrait and landscape photography from Muslim photographers worldwide." },
    { slug: "architecture", name: "Architecture", category: "Architecture", color: "#c2410c", palette: P.terracotta, mod: "yusuf_r",
      description: "Mosques, homes, cities and heritage. From sketches to built work and research." },
    { slug: "islamic-art", name: "Islamic Art & Calligraphy", category: "Islamic Art", color: "#0f766e", palette: P.emerald, mod: "fatimazahra",
      description: "Geometry, illumination, calligraphy and the crafts — traditional and contemporary." },
    { slug: "programming", name: "Programming", category: "Software Engineering", color: "#15803d", palette: P.teal, mod: "ibrahimd",
      description: "Code, open source, side projects and careers in tech. All languages and stacks welcome." },
    { slug: "film", name: "Film & Video", category: "Film & Video", color: "#334155", palette: P.night, mod: "omarf",
      description: "Filmmaking, editing, documentaries and motion. Share reels, ask for feedback, find crew." },
    { slug: "writing", name: "Writing", category: "Writing", color: "#7c3aed", palette: P.plum, mod: "hana_writes",
      description: "Poetry, fiction, essays and journalism. Workshops, prompts and publishing advice." },
    { slug: "entrepreneurship", name: "Entrepreneurship", category: "Entrepreneurship", color: "#a16207", palette: P.saffron, mod: "zayd",
      description: "Founders and builders: ethical business, halal funding, launching and growing products." },
    { slug: "ui-ux", name: "UI/UX Design", category: "UI/UX", color: "#0369a1", palette: P.sea, mod: "bilal",
      description: "Interfaces, research and product design. Portfolio reviews every Friday." },
  ];
  const rules = [
    { title: "Adab first", description: "Critique the work, never the person. Be generous and specific." },
    { title: "Credit creators", description: "Only post work you made or have permission to share — and always credit." },
    { title: "Stay on topic", description: "Keep posts relevant to the community's craft." },
    { title: "No spam or self-promo dumps", description: "Share context and process, not just links." },
  ];
  const communities: Record<string, string> = {};
  for (const [i, c] of communityDefs.entries()) {
    const [row] = await db
      .insert(schema.communities)
      .values({
        slug: c.slug,
        name: c.name,
        description: c.description,
        category: c.category,
        color: c.color,
        rules,
        createdBy: U(c.mod),
        createdAt: days(110 - i),
      })
      .returning({ id: schema.communities.id });
    communities[c.slug] = row!.id;
    const icon = await render(art.rosette(c.palette, 400, 400, i + 40), U(c.mod), "logo");
    const banner = await render(
      [art.starLattice, art.arches, art.dunes, art.skyline][i % 4]!(c.palette, 1800, 420, i + 50),
      U(c.mod),
      "cover",
    );
    await db.update(schema.communities).set({ iconUrl: icon.url, bannerUrl: banner.url }).where(sql`id = ${row!.id}`);
    await db.insert(schema.communityMembers).values({ communityId: row!.id, userId: U(c.mod), role: "moderator" });
  }
  const membership: Record<string, string[]> = {
    amina: ["islamic-art", "ui-ux", "writing"], yusuf_r: ["islamic-art", "photography"], sarahaddad: ["film", "architecture"],
    ibrahimd: ["entrepreneurship", "ui-ux"], laylak: ["graphic-design", "writing", "islamic-art"], omarf: ["photography", "writing"],
    hana_writes: ["film", "graphic-design"], bilal: ["graphic-design", "programming", "entrepreneurship"], maryam_s: ["architecture", "programming"],
    zayd: ["programming", "ui-ux", "graphic-design"], fatimazahra: ["architecture", "graphic-design"], khalidnoor: ["graphic-design", "film", "islamic-art"],
    nadia: ["graphic-design", "islamic-art"], tariq: ["programming", "islamic-art", "graphic-design"],
  };
  for (const [u, slugs] of Object.entries(membership)) {
    await db.insert(schema.communityMembers).values(slugs.map((s) => ({ communityId: communities[s]!, userId: U(u) }))).onConflictDoNothing();
  }
  await client`update communities set member_count = (select count(*) from community_members m where m.community_id = communities.id)`;

  // ─── Projects ──────────────────────────────────────────────────────────────
  console.log("[seed] Creating projects…");
  const projectDefs = [
    { slug: "atlas-of-mosques", title: "Atlas of Small Mosques", owner: "yusuf_r", status: "in_progress", category: "Architecture", palette: P.terracotta, gen: "arches",
      summary: "Documenting 100 neighbourhood mosques that never make the guidebooks — plans, photos and stories.",
      description: "Most architectural histories focus on monumental mosques. This atlas documents the *small* ones: converted shopfronts, village masjids and community centres.\n\nEach entry includes:\n- measured plan drawings\n- photographs of the prayer hall and ablution areas\n- an interview with someone who prays there\n\nWe have 34 entries so far across Türkiye, Morocco and the UK.",
      tags: ["architecture", "heritage", "mosques", "research"], contributors: [["fatimazahra", "Interior surveys"], ["sarahaddad", "Photography"]] },
    { slug: "huroof-type-family", title: "Huroof — a bilingual type family", owner: "nadia", status: "in_progress", category: "Design", palette: P.lapis, gen: "type",
      summary: "A Latin–Arabic type family designed to sit together naturally in editorial layouts.",
      description: "Huroof pairs a Naskh-inspired Arabic with a humanist Latin, designed from the start to share rhythm, colour and vertical metrics.\n\nCurrently drawing the Regular and Bold masters. Looking for testers who set bilingual text regularly.",
      tags: ["typography", "arabic", "type-design"], contributors: [["amina", "Calligraphy consultant"]] },
    { slug: "ramadan-nights", title: "Ramadan Nights", owner: "sarahaddad", status: "completed", category: "Photography", palette: P.night, gen: "skyline",
      summary: "A photo series from 30 nights of Ramadan in Amman — iftar tables, night prayers and empty streets at suhoor.",
      description: "Thirty nights, thirty photographs. Shot entirely on a 35mm prime, mostly after maghrib.\n\nThe series was exhibited at a small gallery in Jabal al-Weibdeh and is now available as a printed zine.",
      tags: ["photography", "ramadan", "documentary"], contributors: [] },
    { slug: "qibla-wear-os", title: "Qibla for Wear OS", owner: "ibrahimd", status: "completed", category: "Software", palette: P.emerald, gen: "ui",
      summary: "A tiny, battery-friendly qibla compass and prayer-time complication for smartwatches.",
      description: "Open-source, no tracking, works offline. Uses the device magnetometer with a calibration hint and falls back to sun position.\n\n[Source on GitHub](https://github.com/example/qibla-wear)",
      tags: ["open-source", "android", "prayer-times"], contributors: [] },
    { slug: "the-desert-library", title: "The Desert Library", owner: "omarf", status: "idea", category: "Film & Video", palette: P.sand, gen: "dunes",
      summary: "A short film about a librarian who drives a van of books between oasis towns. Early idea — feedback welcome.",
      description: "Logline: *An ageing librarian and a runaway teenager share a road, a van and 2,000 books.*\n\nI have a treatment and a rough budget. Next step is finding a co-writer and a producer.",
      tags: ["short-film", "screenwriting", "idea"], contributors: [] },
    { slug: "open-patterns", title: "Open Patterns", owner: "tariq", status: "in_progress", category: "Software", palette: P.teal, gen: "lattice",
      summary: "An open-source library of Islamic geometric patterns as editable SVG and code.",
      description: "Every pattern is defined parametrically, so you can change the symmetry, line weight and interlace. Exports to SVG, PNG and a JS API.\n\nWe have 48 patterns so far. Contributions very welcome.",
      tags: ["open-source", "geometry", "svg", "islamic-art"], contributors: [["bilal", "Docs & UI"], ["khalidnoor", "Motion presets"]] },
    { slug: "poems-of-the-hijra", title: "Poems of the Hijra", owner: "hana_writes", status: "idea", category: "Writing", palette: P.plum, gen: "mountains",
      summary: "A poetry collection retracing journeys of migration — the first one, and ours.",
      description: "A sequence of 40 poems in English with a handful in Malay. I'm looking for an illustrator to collaborate on the chapter openers.",
      tags: ["poetry", "migration", "book"], contributors: [] },
    { slug: "cool-masjid-toolkit", title: "Cool Masjid Toolkit", owner: "maryam_s", status: "idea", category: "Research", palette: P.teal, gen: "arches",
      summary: "Low-cost passive cooling retrofits for community mosques in hot climates.",
      description: "Combining my research on passive cooling with real buildings. Goal: a free guide with 10 retrofits under $2,000 each.",
      tags: ["climate", "architecture", "research"], contributors: [["fatimazahra", "Design"], ["yusuf_r", "Architecture advisor"]] },
    { slug: "halal-fintech-onboarding", title: "Ethical fintech onboarding", owner: "bilal", status: "completed", category: "Design", palette: P.sea, gen: "ui",
      summary: "A redesign of a savings app's onboarding that cut drop-off by 38%.",
      description: "Case study: research, flows, and the final UI. The key insight was explaining *how* returns are generated in plain language, up front.",
      tags: ["ux", "fintech", "case-study"], contributors: [] },
    { slug: "zellige-game", title: "Zellige — a tiling puzzle game", owner: "tariq", status: "in_progress", category: "Software", palette: P.saffron, gen: "rosette",
      summary: "A meditative puzzle game where you complete Islamic tilings piece by piece.",
      description: "Built in Godot. Each level is a real tiling pattern, and finishing it reveals where in the world it comes from.\n\nPlaytest build coming this winter.",
      tags: ["game-dev", "puzzle", "geometry"], contributors: [["khalidnoor", "Art & motion"]] },
  ] as const;
  const genFor = (gen: string, p: art.Palette, w: number, h: number, seed: number, label = "") =>
    gen === "arches" ? art.arches(p, w, h, seed)
    : gen === "type" ? art.typeSpecimen(p, w, h, seed, "حروف", "Huroof Regular", true)
    : gen === "skyline" ? art.skyline(p, w, h, seed)
    : gen === "ui" ? art.uiMock(p, w, h, seed, label || "Barakah")
    : gen === "dunes" ? art.dunes(p, w, h, seed)
    : gen === "lattice" ? art.starLattice(p, w, h, seed)
    : gen === "mountains" ? art.mountains(p, w, h, seed)
    : art.rosette(p, w, h, seed);

  const projects: Record<string, string> = {};
  for (const [i, p] of projectDefs.entries()) {
    const cover = await render(genFor(p.gen, p.palette, 1600, 1000, i + 70, p.title.split(" ")[0]), U(p.owner), "media");
    const extra = await Promise.all(
      [1, 2].map((k) => render(genFor(p.gen, p.palette, 1200, 900, i * 10 + k + 80, p.title.split(" ")[0]), U(p.owner), "media")),
    );
    const [row] = await db
      .insert(schema.projects)
      .values({
        slug: p.slug,
        ownerId: U(p.owner),
        title: p.title,
        summary: p.summary,
        description: p.description,
        cover,
        images: [cover, ...extra],
        category: p.category,
        tags: [...p.tags],
        status: p.status,
        links: [{ label: "Website", url: `https://${p.slug}.example.com` }],
        createdAt: days(60 - i * 4),
        updatedAt: days(20 - i),
      })
      .returning({ id: schema.projects.id });
    projects[p.slug] = row!.id;
    for (const [name, role] of p.contributors) {
      await db.insert(schema.projectContributors).values({ projectId: row!.id, userId: U(name), role });
    }
  }

  // ─── Gallery ───────────────────────────────────────────────────────────────
  console.log("[seed] Rendering gallery…");
  type G = { title: string; by: string; cat: schema.GalleryCategory; gen: () => string; w: number; h: number; tags: string[]; project?: string; desc?: string };
  const g: G[] = [
    { title: "Khatam study in lapis", by: "fatimazahra", cat: "artwork", w: 1200, h: 1500, gen: () => art.starLattice(P.lapis, 1200, 1500, 1), tags: ["geometry", "pattern", "khatam"], desc: "Eight-pointed star study, drawn by hand then traced." },
    { title: "Sixteen-fold rosette", by: "khalidnoor", cat: "artwork", w: 1200, h: 1200, gen: () => art.rosette(P.saffron, 1200, 1200, 2), tags: ["geometry", "rosette"] },
    { title: "Arcade, late afternoon", by: "yusuf_r", cat: "architecture", w: 1600, h: 1100, gen: () => art.arches(P.terracotta, 1600, 1100, 3), tags: ["arches", "light"], project: "atlas-of-mosques" },
    { title: "Wadi Rum at dusk", by: "sarahaddad", cat: "photography", w: 1200, h: 1600, gen: () => art.dunes(P.sand, 1200, 1600, 4), tags: ["landscape", "desert", "jordan"] },
    { title: "Night over the old city", by: "sarahaddad", cat: "photography", w: 1600, h: 1067, gen: () => art.skyline(P.night, 1600, 1067, 5), tags: ["night", "city"], project: "ramadan-nights" },
    { title: "Lecture series poster", by: "amina", cat: "graphic-design", w: 1200, h: 1700, gen: () => art.poster(P.lapis, 1200, 1700, 6, "LIGHT", "Lectures on art & faith · Spring"), tags: ["poster", "print"] },
    { title: "Barakah savings — home", by: "bilal", cat: "ui-ux", w: 1400, h: 1400, gen: () => art.uiMock(P.sea, 1400, 1400, 7, "Barakah"), tags: ["fintech", "mobile", "ui"], project: "halal-fintech-onboarding" },
    { title: "حروف specimen", by: "nadia", cat: "typography", w: 1400, h: 1000, gen: () => art.typeSpecimen(P.lapis, 1400, 1000, 8, "حروف", "Huroof Regular", true), tags: ["arabic", "type"], project: "huroof-type-family" },
    { title: "Aa — Huroof Latin", by: "nadia", cat: "typography", w: 1000, h: 1250, gen: () => art.typeSpecimen(P.emerald, 1000, 1250, 9, "Aa", "Huroof Latin Bold"), tags: ["latin", "type"], project: "huroof-type-family" },
    { title: "Atlas mountains, morning", by: "fatimazahra", cat: "photography", w: 1600, h: 900, gen: () => art.mountains(P.teal, 1600, 900, 10), tags: ["landscape", "morocco"] },
    { title: "Bloom experiment #4", by: "khalidnoor", cat: "experimental", w: 1200, h: 1500, gen: () => art.blobs(P.plum, 1200, 1500, 11), tags: ["generative", "colour"] },
    { title: "Riad courtyard", by: "fatimazahra", cat: "architecture", w: 1200, h: 1500, gen: () => art.arches(P.emerald, 1200, 1500, 12), tags: ["interior", "riad"] },
    { title: "Zellige level 7", by: "tariq", cat: "experimental", w: 1200, h: 1200, gen: () => art.rosette(P.teal, 1200, 1200, 13), tags: ["game", "tiling"], project: "zellige-game" },
    { title: "Poetry night flyer", by: "hana_writes", cat: "graphic-design", w: 1200, h: 1500, gen: () => art.poster(P.plum, 1200, 1500, 14, "VERSE", "An evening of poetry · Kuala Lumpur"), tags: ["poster", "poetry"] },
    { title: "Prayer times widget", by: "ibrahimd", cat: "ui-ux", w: 1200, h: 1500, gen: () => art.uiMock(P.emerald, 1200, 1500, 15, "Waqt"), tags: ["widget", "ui"], project: "qibla-wear-os" },
    { title: "Dunes study II", by: "omarf", cat: "photography", w: 1600, h: 1000, gen: () => art.dunes(P.saffron, 1600, 1000, 16), tags: ["desert", "film-still"], project: "the-desert-library" },
    { title: "Girih in saffron", by: "tariq", cat: "artwork", w: 1500, h: 1100, gen: () => art.starLattice(P.saffron, 1500, 1100, 17), tags: ["geometry", "pattern"], project: "open-patterns" },
    { title: "Blue hour skyline", by: "yusuf_r", cat: "architecture", w: 1200, h: 1600, gen: () => art.skyline(P.sea, 1200, 1600, 18), tags: ["istanbul", "domes"] },
    { title: "Ink & gold rosette", by: "amina", cat: "calligraphy", w: 1200, h: 1200, gen: () => art.rosette(P.night, 1200, 1200, 19), tags: ["illumination", "gold"] },
    { title: "Bismillah study", by: "amina", cat: "calligraphy", w: 1600, h: 900, gen: () => art.typeSpecimen(P.sand, 1600, 900, 20, "بسم الله", "Thuluth study · ink on paper", true), tags: ["thuluth", "arabic"] },
    { title: "Spring zine cover", by: "laylak", cat: "illustration", w: 1200, h: 1600, gen: () => art.poster(P.rose, 1200, 1600, 21, "BLOOM", "A zine for young readers"), tags: ["zine", "kids"] },
    { title: "Moonrise, Atlas", by: "laylak", cat: "illustration", w: 1600, h: 1100, gen: () => art.mountains(P.night, 1600, 1100, 22), tags: ["night", "picture-book"] },
    { title: "Field sketch: domes", by: "maryam_s", cat: "architecture", w: 1400, h: 1000, gen: () => art.skyline(P.sand, 1400, 1000, 23), tags: ["sketch", "climate"], project: "cool-masjid-toolkit" },
    { title: "Motion loop: lattice", by: "khalidnoor", cat: "experimental", w: 1080, h: 1350, gen: () => art.starLattice(P.night, 1080, 1350, 24), tags: ["motion", "loop"] },
    { title: "Market day poster", by: "zayd", cat: "graphic-design", w: 1200, h: 1600, gen: () => art.poster(P.saffron, 1200, 1600, 25, "SOUQ", "Makers market · Lagos"), tags: ["event", "market"] },
    { title: "Rose garden study", by: "laylak", cat: "illustration", w: 1200, h: 1200, gen: () => art.blobs(P.rose, 1200, 1200, 26), tags: ["colour", "texture"] },
    { title: "Sea wall, Essaouira", by: "fatimazahra", cat: "photography", w: 1600, h: 1100, gen: () => art.mountains(P.sea, 1600, 1100, 27), tags: ["coast", "morocco"] },
    { title: "Onboarding flow v3", by: "bilal", cat: "ui-ux", w: 1600, h: 1200, gen: () => art.uiMock(P.lapis, 1600, 1200, 28, "Sadaqa"), tags: ["onboarding", "ux"] },
    { title: "Courtyard in terracotta", by: "yusuf_r", cat: "architecture", w: 1200, h: 1500, gen: () => art.arches(P.sand, 1200, 1500, 29), tags: ["courtyard", "heritage"], project: "atlas-of-mosques" },
    { title: "Generative tiles, set B", by: "tariq", cat: "experimental", w: 1200, h: 1200, gen: () => art.rosette(P.lapis, 1200, 1200, 30), tags: ["generative", "open-source"], project: "open-patterns" },
  ];
  const gallery: string[] = [];
  for (const [i, it] of g.entries()) {
    const media = await render(it.gen(), U(it.by), "media");
    const [row] = await db
      .insert(schema.galleryItems)
      .values({
        authorId: U(it.by),
        title: it.title,
        description: it.desc ?? "",
        category: it.cat,
        media,
        tags: it.tags,
        projectId: it.project ? projects[it.project] : null,
        createdAt: hours(6 + i * 17),
      })
      .returning({ id: schema.galleryItems.id });
    gallery.push(row!.id);
  }

  // ─── Forum posts ──────────────────────────────────────────────────────────
  console.log("[seed] Writing posts & comments…");
  type PostDef = { c: string; by: string; type: schema.PostType; title: string; body: string; tags: string[]; h: number; img?: () => string; link?: string; project?: string };
  const postDefs: PostDef[] = [
    { c: "islamic-art", by: "fatimazahra", type: "showcase", h: 5, title: "Finished my first full zellige panel design — 3 months of work",
      body: "Worked with a maalem in Fes to translate this into real tiles. The hardest part was the transition between the 8-fold and 12-fold zones.\n\nHappy to share the construction lines if anyone is interested.", tags: ["zellige", "geometry"],
      img: () => art.starLattice(P.teal, 1600, 1100, 101) },
    { c: "graphic-design", by: "amina", type: "question", h: 9, title: "How do you pair Arabic and Latin type in a brand system?",
      body: "Working on an identity for a bilingual publisher. I keep running into mismatched x-heights and colour.\n\n- Do you match weights by eye or by stem width?\n- Any favourite pairings?", tags: ["typography", "branding", "arabic"] },
    { c: "architecture", by: "maryam_s", type: "idea", h: 14, title: "What if every new masjid had to publish its energy use?",
      body: "Thinking about a simple open dataset: kWh per square metre per year for mosques. It would make it much easier to show which design choices actually work in hot climates.\n\nWould your community share this data?", tags: ["climate", "data"], project: "cool-masjid-toolkit" },
    { c: "programming", by: "ibrahimd", type: "resource", h: 20, title: "I open-sourced our prayer-times calculation library",
      body: "It supports all major calculation methods, high-latitude rules and returns results as plain timestamps. MIT licensed.\n\nFeedback and PRs welcome!", tags: ["open-source", "library"], link: "https://github.com/example/prayer-times" },
    { c: "photography", by: "sarahaddad", type: "showcase", h: 26, title: "Night prayers in Amman — from my Ramadan series",
      body: "Shot handheld at 1/30s. I wanted the motion blur to feel like the quiet movement of the congregation.", tags: ["ramadan", "documentary"],
      img: () => art.skyline(P.night, 1600, 1067, 102), project: "ramadan-nights" },
    { c: "film", by: "omarf", type: "project", h: 32, title: "Looking for feedback on the treatment for my short film",
      body: "The Desert Library is about a librarian driving books between oasis towns. Treatment is 4 pages. Would love notes on the second act — it sags.", tags: ["screenwriting", "feedback"], project: "the-desert-library" },
    { c: "entrepreneurship", by: "zayd", type: "discussion", h: 40, title: "Raising without riba: what actually worked for us",
      body: "We closed a small round using a revenue-share agreement instead of convertible notes. Here's what I learned:\n\n1. Most angels had never seen the structure — bring a one-pager.\n2. Model the cap carefully; it matters more than the percentage.\n3. A scholar's review letter built a lot of trust.\n\nAMA in the comments.", tags: ["fundraising", "islamic-finance"] },
    { c: "writing", by: "hana_writes", type: "discussion", h: 50, title: "Writing prompt: a door you remember from childhood",
      body: "This week's prompt. 200 words, any form. Post yours in the comments and I'll pick a few to feature in the zine.", tags: ["prompt", "workshop"] },
    { c: "ui-ux", by: "bilal", type: "showcase", h: 58, title: "Case study: we cut onboarding drop-off by 38%",
      body: "The trick wasn't fewer screens — it was explaining *where returns come from* before asking for any money. Full write-up on the project page.", tags: ["case-study", "fintech"],
      img: () => art.uiMock(P.sea, 1600, 1200, 103, "Barakah"), project: "halal-fintech-onboarding" },
    { c: "islamic-art", by: "tariq", type: "project", h: 70, title: "Open Patterns now has 48 parametric patterns",
      body: "You can now change the symmetry and interlace width of any pattern and export to SVG. Next up: a Figma plugin.", tags: ["open-source", "geometry"], project: "open-patterns",
      img: () => art.rosette(P.lapis, 1400, 1000, 104) },
    { c: "graphic-design", by: "laylak", type: "question", h: 80, title: "Print shops that handle Arabic text properly?",
      body: "My last zine came back with broken ligatures. Any recommendations for printers (UK/Canada) who know how to handle Arabic PDFs?", tags: ["print", "arabic"] },
    { c: "architecture", by: "yusuf_r", type: "showcase", h: 96, title: "Survey drawings from a 19th-century village masjid",
      body: "Part of the Atlas of Small Mosques. The mihrab niche is just 1.1m wide — a lesson in proportion.", tags: ["heritage", "drawing"], project: "atlas-of-mosques",
      img: () => art.arches(P.terracotta, 1600, 1000, 105) },
    { c: "programming", by: "tariq", type: "question", h: 110, title: "Best way to render thousands of SVG tiles smoothly on mobile?",
      body: "Our puzzle game draws tiling patterns with up to 4,000 polygons. Canvas? WebGL? Pre-rasterise? Curious what others have done.", tags: ["performance", "svg", "game-dev"] },
    { c: "photography", by: "fatimazahra", type: "showcase", h: 130, title: "Morning light in the Atlas",
      body: "A quick one from the drive to a workshop in the mountains.", tags: ["landscape"], img: () => art.mountains(P.teal, 1600, 1000, 106) },
    { c: "entrepreneurship", by: "bilal", type: "idea", h: 150, title: "A shared design system for Muslim non-profits?",
      body: "So many small charities rebuild the same donation pages. What if we made an open, accessible design system they could all use?", tags: ["design-systems", "nonprofit"] },
    { c: "writing", by: "laylak", type: "question", h: 170, title: "How do you find a literary agent for faith-centred children's books?",
      body: "Two picture books out with a small press. Looking to move to a bigger house. Any advice from those who've been through it?", tags: ["publishing", "kids"] },
  ];
  const posts: { id: string; by: string; title: string }[] = [];
  for (const p of postDefs) {
    const images = p.img ? [await render(p.img(), U(p.by), "media")] : [];
    const [row] = await db
      .insert(schema.posts)
      .values({
        communityId: communities[p.c]!,
        authorId: U(p.by),
        type: p.type,
        title: p.title,
        body: p.body,
        images,
        linkUrl: p.link ?? null,
        tags: p.tags,
        projectId: p.project ? projects[p.project] : null,
        createdAt: hours(p.h),
      })
      .returning({ id: schema.posts.id });
    posts.push({ id: row!.id, by: p.by, title: p.title });
  }

  // Votes: deterministic but varied.
  const names = Object.keys(users);
  const r = art.rng(7);
  for (const [i, p] of posts.entries()) {
    for (const name of names) {
      const roll = r();
      const value = name === p.by ? 1 : roll < 0.62 - i * 0.02 ? 1 : roll > 0.95 ? -1 : 0;
      if (value) await db.insert(schema.postVotes).values({ postId: p.id, userId: U(name), value });
    }
  }
  await client`update posts set
    upvotes = (select count(*) from post_votes v where v.post_id = posts.id and v.value > 0),
    downvotes = (select count(*) from post_votes v where v.post_id = posts.id and v.value < 0),
    score = (select coalesce(sum(value), 0) from post_votes v where v.post_id = posts.id)`;

  // Comment threads.
  const threads: [number, string, string, [string, string][]?][] = [
    [0, "khalidnoor", "This is stunning. Would love to see the construction lines — I've been trying to animate these transitions.", [["fatimazahra", "Sending them over! The 8→12 transition uses a rosette as a hinge."], ["tariq", "Can we add this to Open Patterns? 🙏"]]],
    [0, "yusuf_r", "Which workshop in Fes? I'm planning a research trip next spring.", [["fatimazahra", "I'll DM you — they're small and booked months ahead."]]],
    [1, "nadia", "I start by matching the *colour* of a paragraph at text size, then adjust stems. x-height matching usually makes the Arabic look too small.", [["amina", "That's really helpful, thank you."], ["bilal", "Same experience in UI — optical size matters more than metrics."]]],
    [1, "hana_writes", "As a reader: please give Arabic a bit more leading than you think it needs!"],
    [2, "yusuf_r", "Our community would share it. The hard part is getting meter data — most mosques only have the monthly bill.", [["maryam_s", "Monthly bills are enough to start! I can normalise by floor area."]]],
    [3, "tariq", "Using this in my game for the in-world clock. Works great.", [["ibrahimd", "Love that. Let me know if the high-latitude rules behave."]]],
    [4, "omarf", "The blur really works. What lens?", [["sarahaddad", "35mm f/1.4, almost always wide open."]]],
    [6, "ibrahimd", "Did you need a separate agreement per investor?", [["zayd", "One master agreement, individual side letters. Happy to share the template."]]],
    [7, "laylak", "My grandmother's blue door in Tetouan. The paint peeled in the shape of a map I used to pretend to read."],
    [8, "zayd", "Would love to have you look at our checkout flow sometime.", [["bilal", "Happy to — post it in c/ui-ux on Friday for the review thread."]]],
    [12, "ibrahimd", "Pre-rasterise at a few zoom levels and only redraw the active region. WebGL if you need rotation."],
  ];
  for (const [postIndex, by, body, replies] of threads) {
    const post = posts[postIndex]!;
    const [c] = await db
      .insert(schema.comments)
      .values({ targetType: "post", targetId: post.id, authorId: U(by), body, score: 2 + Math.floor(r() * 9), createdAt: hours(4) })
      .returning({ id: schema.comments.id });
    for (const [rb, rbody] of replies ?? []) {
      await db.insert(schema.comments).values({ targetType: "post", targetId: post.id, parentId: c!.id, authorId: U(rb), body: rbody, score: 1 + Math.floor(r() * 5), createdAt: hours(3) });
    }
  }
  // Project & gallery comments.
  await db.insert(schema.comments).values([
    { targetType: "project", targetId: projects["huroof-type-family"]!, authorId: U("amina"), body: "The bold weight is looking great. Happy to test it in a real layout.", score: 3 },
    { targetType: "project", targetId: projects["the-desert-library"]!, authorId: U("hana_writes"), body: "I'd love to read the treatment — I've co-written two shorts before.", score: 4 },
    { targetType: "gallery", targetId: gallery[0]!, authorId: U("khalidnoor"), body: "The interlace is so clean.", score: 2 },
    { targetType: "gallery", targetId: gallery[3]!, authorId: U("omarf"), body: "This palette is exactly what I want for the film.", score: 3 },
  ]);
  await client`update posts set comment_count = (select count(*) from comments c where c.target_type = 'post' and c.target_id = posts.id and c.deleted_at is null)`;
  await client`update projects set comment_count = (select count(*) from comments c where c.target_type = 'project' and c.target_id = projects.id and c.deleted_at is null)`;
  await client`update gallery_items set comment_count = (select count(*) from comments c where c.target_type = 'gallery' and c.target_id = gallery_items.id and c.deleted_at is null)`;

  // Gallery likes.
  for (const [i, id] of gallery.entries()) {
    for (const name of names) if (r() < 0.55 - (i % 7) * 0.05) await db.insert(schema.galleryLikes).values({ itemId: id, userId: U(name) }).onConflictDoNothing();
  }
  await client`update gallery_items set like_count = (select count(*) from gallery_likes l where l.item_id = gallery_items.id)`;

  // ─── Directory ─────────────────────────────────────────────────────────────
  console.log("[seed] Building the directory…");
  const listingDefs = [
    { name: "Mihrab Studio", cat: "studio", by: "yusuf_r", pal: P.terracotta, featured: true, loc: "Istanbul, Türkiye", tags: ["branding", "architecture", "identity"],
      tagline: "Identity and wayfinding for cultural and sacred spaces.", desc: "Mihrab Studio designs identities, signage and wayfinding systems for mosques, museums and cultural centres. We work bilingually from day one." },
    { name: "Qalam Type Foundry", cat: "resource", by: "nadia", pal: P.lapis, featured: true, loc: "Berlin, Germany", tags: ["fonts", "arabic", "typography"],
      tagline: "Independent Arabic and bilingual typefaces for screen and print.", desc: "A small foundry publishing carefully engineered Arabic and Latin–Arabic type families. Trial fonts are free for students." },
    { name: "Waqt", cat: "product", by: "ibrahimd", pal: P.emerald, featured: true, loc: "Remote", tags: ["app", "productivity", "prayer-times"],
      tagline: "A calendar that plans your day around prayer times.", desc: "Waqt syncs with your calendar and automatically protects time for salah, adjusting as prayer times shift through the year." },
    { name: "The Makers' Majlis", cat: "organization", by: "zayd", pal: P.saffron, featured: true, loc: "Lagos, Nigeria", tags: ["community", "makers", "events"],
      tagline: "A collective of Muslim makers running markets and workshops across West Africa.", desc: "Monthly makers' markets, skill-share workshops and a microgrant fund for craftspeople." },
    { name: "Amina Yusuf", cat: "creator", by: "amina", pal: P.lapis, featured: false, loc: "London, UK", tags: ["branding", "calligraphy"],
      tagline: "Brand identities with a calligraphic heart.", desc: "Independent designer working with publishers, charities and founders on bilingual brand identities." },
    { name: "Layla Karim Illustration", cat: "creator", by: "laylak", pal: P.rose, featured: false, loc: "Toronto, Canada", tags: ["illustration", "kids", "books"],
      tagline: "Picture books and editorial illustration for young readers.", desc: "Available for picture books, educational materials and editorial commissions." },
    { name: "Dune Pictures", cat: "studio", by: "omarf", pal: P.sand, featured: false, loc: "Cairo, Egypt", tags: ["film", "documentary", "production"],
      tagline: "A small production house for documentaries and branded films.", desc: "Development, production and post for documentary and short-form film." },
    { name: "Noor & Co. Creative", cat: "agency", by: "bilal", pal: P.sea, featured: false, loc: "Lahore, Pakistan", tags: ["agency", "ux", "campaigns"],
      tagline: "Product and campaign design for ethical brands.", desc: "We help ethical finance, health and education brands design products people trust." },
    { name: "Open Patterns", cat: "resource", by: "tariq", pal: P.teal, featured: false, loc: "Remote", tags: ["open-source", "geometry", "svg"],
      tagline: "Free, parametric Islamic geometric patterns as SVG and code.", desc: "An open-source library of geometric patterns you can customise and export." },
    { name: "Zellige Atelier", cat: "studio", by: "fatimazahra", pal: P.teal, featured: false, loc: "Casablanca, Morocco", tags: ["interiors", "craft", "zellige"],
      tagline: "Contemporary interiors made with Moroccan master craftspeople.", desc: "Interior architecture practice working hand in hand with maalems on tile, plaster and wood." },
    { name: "Khayr Microgrants", cat: "organization", by: "maryam_s", pal: P.emerald, featured: false, loc: "Boston, USA", tags: ["grants", "funding", "nonprofit"],
      tagline: "Small, fast grants for Muslim creatives and researchers.", desc: "Grants of $500–$2,000 decided within two weeks. Rolling applications." },
    { name: "Souq Supply", cat: "product", by: "zayd", pal: P.saffron, featured: false, loc: "Lagos, Nigeria", tags: ["marketplace", "ecommerce", "startup"],
      tagline: "A marketplace connecting Muslim makers with customers across Africa.", desc: "Payments, logistics and storefronts built for small makers." },
    { name: "Motion Geometry Pack", cat: "resource", by: "khalidnoor", pal: P.night, featured: false, loc: "Dubai, UAE", tags: ["motion", "templates", "3d"],
      tagline: "After Effects & Blender presets for animated geometric patterns.", desc: "40+ presets, free for personal use." },
  ] as const;
  const listingIds: string[] = [];
  for (const [i, l] of listingDefs.entries()) {
    const logo = await render(art.logo(l.pal, i + 200, l.name[0]!), U(l.by), "logo");
    const cover = await render([art.starLattice, art.dunes, art.arches, art.rosette, art.skyline][i % 5]!(l.pal, 1600, 900, i + 210), U(l.by), "media");
    const slug = l.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const [row] = await db
      .insert(schema.listings)
      .values({
        slug,
        ownerId: U(l.by),
        name: l.name,
        tagline: l.tagline,
        description: l.desc,
        category: l.cat,
        logoUrl: logo.url,
        cover,
        website: `https://${slug}.example.com`,
        links: { instagram: `https://instagram.com/${slug.replace(/-/g, "")}` },
        location: l.loc,
        tags: [...l.tags],
        featured: l.featured,
        createdAt: days(40 - i * 2),
      })
      .returning({ id: schema.listings.id });
    listingIds.push(row!.id);
    for (const name of names) if (r() < 0.6 - i * 0.03) await db.insert(schema.listingUpvotes).values({ listingId: row!.id, userId: U(name) }).onConflictDoNothing();
  }
  await client`update listings set upvote_count = (select count(*) from listing_upvotes u where u.listing_id = listings.id) + seeded_upvotes`;

  // Project upvotes, spread over the last two weeks so "top of the week" has something to rank.
  for (const [i, id] of Object.values(projects).entries()) {
    for (const [k, name] of names.entries()) {
      if (r() < 0.75 - i * 0.04) {
        await db
          .insert(schema.projectUpvotes)
          .values({ projectId: id, userId: U(name), createdAt: days(((k * 3 + i) % 14) + r()) })
          .onConflictDoNothing();
      }
    }
  }
  await client`update projects set upvote_count = (select count(*) from project_upvotes u where u.project_id = projects.id)`;

  // ─── Collaborations ───────────────────────────────────────────────────────
  console.log("[seed] Posting collaborations & opportunities…");
  const collabDefs = [
    { by: "omarf", project: "the-desert-library", title: "Co-writer for a short film about a travelling library", collabType: "creative", compensation: "unpaid", locationType: "remote",
      roles: ["Screenwriting", "Story editing"], description: "I have a 4-page treatment and a rough budget. Looking for a co-writer to develop the script with me over 3 months. Credit as co-writer and a share of any festival prizes." },
    { by: "tariq", project: "zellige-game", title: "Sound designer for a meditative puzzle game", collabType: "freelance", compensation: "paid", locationType: "remote",
      roles: ["Sound design", "Audio"], description: "Zellige needs a calm, music-free soundscape: water, tiles clicking, wind. Paid per milestone, roughly 20 hours of work." },
    { by: "zayd", project: null, title: "Technical co-founder for a makers' marketplace", collabType: "cofounder", compensation: "equity", locationType: "hybrid", location: "Lagos, Nigeria",
      roles: ["Backend", "Mobile apps", "Product strategy"], description: "Souq Supply has 120 makers on a waitlist and a working prototype. Looking for a technical co-founder to own the platform. Equity + salary after our next round." },
    { by: "maryam_s", project: "cool-masjid-toolkit", title: "Architects to pilot passive-cooling retrofits", collabType: "partnership", compensation: "volunteer", locationType: "remote",
      roles: ["Architecture", "Research"], description: "We need 3–5 architects who can each work with one local mosque to pilot a retrofit from the toolkit and measure the results." },
    { by: "hana_writes", project: "poems-of-the-hijra", title: "Illustrator for a poetry collection", collabType: "creative", compensation: "paid", locationType: "remote",
      roles: ["Illustration"], description: "Twelve chapter-opening illustrations for a poetry collection about migration. Ink or watercolour preferred. Modest budget from a small grant." },
    { by: "tariq", project: "open-patterns", title: "Contributors wanted: Open Patterns Figma plugin", collabType: "open-source", compensation: "volunteer", locationType: "remote",
      roles: ["Frontend", "Figma"], description: "Help us build a Figma plugin that inserts parametric patterns. TypeScript experience helpful. Good first issues are labelled." },
  ] as const;
  const collabIds: string[] = [];
  for (const [i, c] of collabDefs.entries()) {
    const [row] = await db
      .insert(schema.collaborations)
      .values({
        authorId: U(c.by),
        projectId: c.project ? projects[c.project] : null,
        title: c.title,
        description: c.description,
        roles: [...c.roles],
        collabType: c.collabType,
        compensation: c.compensation,
        locationType: c.locationType,
        location: "location" in c ? c.location : null,
        contactMethod: "in_app",
        createdAt: days(2 + i * 3),
      })
      .returning({ id: schema.collaborations.id });
    collabIds.push(row!.id);
  }
  await db.insert(schema.collabInterests).values([
    { collabId: collabIds[0]!, userId: U("hana_writes"), message: "I've co-written two shorts and would love to read the treatment!" },
    { collabId: collabIds[4]!, userId: U("laylak"), message: "Ink and watercolour is exactly my thing — portfolio on my profile." },
    { collabId: collabIds[5]!, userId: U("bilal"), message: "Happy to help with the plugin UI." },
  ]);
  await client`update collaborations set interest_count = (select count(*) from collab_interests i where i.collab_id = collaborations.id)`;

  // ─── Opportunities ────────────────────────────────────────────────────────
  const oppDefs = [
    { title: "Emerging Muslim Artists Prize", org: "The Lantern Foundation", type: "competition", deadline: 24, featured: true, remote: true, comp: "£5,000 first prize", by: "amina",
      summary: "An annual prize for artists in the first five years of their practice, across any medium.", eligibility: "Artists of any nationality in the first five years of practice. One submission per person." },
    { title: "Build for the Ummah Hackathon", org: "Ummah Builders Network", type: "hackathon", deadline: 12, featured: true, remote: true, comp: "$15,000 in prizes", by: "ibrahimd",
      summary: "A 48-hour online hackathon building tools for mosques, charities and community organisations.", eligibility: "Teams of 1–4. Students and professionals welcome." },
    { title: "Creative Research Fellowship", org: "Khayr Microgrants", type: "grant", deadline: 40, featured: false, remote: true, comp: "Up to $2,000", by: "maryam_s",
      summary: "Small grants for research-led creative projects — from documentaries to design studies.", eligibility: "Individuals or small teams with a clear 3–6 month project plan." },
    { title: "Islamic Arts MA Scholarship", org: "Institute of Traditional Arts (fictional)", type: "scholarship", deadline: 55, featured: false, remote: false, location: "London, UK", comp: "Full tuition", by: "fatimazahra",
      summary: "Two fully funded places on a master's programme in traditional arts and crafts.", eligibility: "Applicants with a portfolio of geometry, calligraphy, illumination or crafts." },
    { title: "Junior Product Designer", org: "Barakah Savings (fictional)", type: "job", deadline: 18, featured: false, remote: true, comp: "Competitive + benefits", by: "bilal",
      summary: "Join a small team designing ethical savings and investment products.", eligibility: "1–2 years of product design experience. Portfolio required." },
    { title: "Documentary Editing Internship", org: "Dune Pictures", type: "internship", deadline: 30, featured: false, remote: false, location: "Cairo, Egypt", comp: "Paid stipend", by: "omarf",
      summary: "A three-month paid internship assisting on a feature documentary edit.", eligibility: "Students or recent graduates with Premiere or Resolve experience." },
    { title: "Open Call: Light & Geometry Exhibition", org: "Mihrab Studio", type: "exhibition", deadline: 35, featured: true, remote: false, location: "Istanbul, Türkiye", comp: "Production budget provided", by: "yusuf_r",
      summary: "We're selecting 12 works exploring light and geometry for a group exhibition this spring.", eligibility: "All mediums. Works must be suitable for indoor exhibition." },
    { title: "Founders' Mentorship Circle", org: "The Makers' Majlis", type: "mentorship", deadline: null, featured: false, remote: true, comp: "Free", by: "zayd",
      summary: "A rolling, six-week mentorship circle pairing early founders with experienced operators.", eligibility: "Founders with a product in market or a working prototype." },
    { title: "Halal Seed Fund — Spring cohort", org: "Amanah Ventures (fictional)", type: "funding", deadline: 45, featured: false, remote: true, comp: "$50k–$150k (revenue-share)", by: "zayd",
      summary: "Shariah-compliant pre-seed funding for startups built by Muslim founders.", eligibility: "Pre-seed companies with at least one full-time founder." },
  ] as const;
  for (const [i, o] of oppDefs.entries()) {
    const slug = `${o.title} ${o.org}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    await db.insert(schema.opportunities).values({
      slug,
      postedBy: U(o.by),
      title: o.title,
      organization: o.org,
      type: o.type,
      summary: o.summary,
      description: `${o.summary}\n\n### What you'll get\n- ${o.comp}\n- Visibility across the muslimbuilt community\n\n### How to apply\nSubmit through the application link with a short statement and examples of your work.`,
      eligibility: o.eligibility,
      deadline: o.deadline === null ? null : future(o.deadline),
      location: "location" in o ? o.location : null,
      isRemote: o.remote,
      compensation: o.comp,
      applyUrl: `https://${slug.slice(0, 30)}.example.com/apply`,
      tags: [o.type],
      featured: o.featured,
      createdAt: days(3 + i * 2),
    });
  }

  // ─── Social graph, saves, collections, notifications ──────────────────────
  console.log("[seed] Connecting people…");
  for (const a of names) {
    for (const b of names) {
      if (a !== b && r() < 0.35) await db.insert(schema.follows).values({ followerId: U(a), followingId: U(b) }).onConflictDoNothing();
    }
  }
  for (const name of ["amina", "bilal", "tariq"]) {
    await db.insert(schema.saves).values([
      { userId: U(name), targetType: "post", targetId: posts[1]!.id },
      { userId: U(name), targetType: "gallery", targetId: gallery[0]! },
      { userId: U(name), targetType: "listing", targetId: listingIds[1]! },
      { userId: U(name), targetType: "project", targetId: projects["open-patterns"]! },
    ]).onConflictDoNothing();
  }
  await client`update gallery_items set save_count = (select count(*) from saves s where s.target_type = 'gallery' and s.target_id = gallery_items.id)`;
  await client`update projects set save_count = (select count(*) from saves s where s.target_type = 'project' and s.target_id = projects.id)`;
  const [col] = await db.insert(schema.collections).values({ userId: U("amina"), name: "Geometry references", description: "Patterns I keep coming back to." }).returning({ id: schema.collections.id });
  await db.insert(schema.collectionItems).values([0, 1, 12, 16].map((i) => ({ collectionId: col!.id, itemId: gallery[i]! })));
  await db.insert(schema.notifications).values([
    { userId: U("amina"), actorId: U("nadia"), type: "comment", subject: postDefs[1]!.title, excerpt: "I start by matching the colour of a paragraph at text size…", link: `/post/${posts[1]!.id}` },
    { userId: U("amina"), actorId: U("khalidnoor"), type: "follow", link: "/u/khalidnoor" },
    { userId: U("amina"), actorId: U("laylak"), type: "like", subject: "Lecture series poster", link: `/gallery/${gallery[5]!}`, createdAt: hours(30), readAt: hours(20) },
  ]);

  console.log(
    remote
      ? "[seed] Done. Demo accounts have random passwords and no admin rights; nobody can sign in as them."
      : `[seed] Done. Sign in as "amina" (admin) or any seeded user with password "${DEMO_PASSWORD}".`,
  );
} finally {
  await client.end();
  await stop?.();
}
