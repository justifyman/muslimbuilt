/**
 * Adds a small set of realistic placeholder content (ten fictional makers, their posts,
 * forum posts and directory listings, with votes and a few replies), so the timeline
 * has something in it before real people arrive. Works on any database, including
 * Supabase, and never touches anything else.
 *
 *   npm run db:demo              # add it (once; it refuses to add twice)
 *   npm run db:demo -- --remove  # take it all out again (pictures included)
 *   npm run db:demo -- --pictures  # give placeholder accounts added before pictures existed theirs
 *   npm run db:demo -- --gallery   # give placeholder accounts added before the gallery slot their gallery work
 *   npm run db:demo -- --listings  # take out only the placeholder directory listings (logos included), keep the rest
 *   npm run db:demo -- --forums    # give the demo forums without pictures an icon and a banner
 *   npm run db:demo -- --avatars   # redraw the placeholder accounts' profile pictures (replaces the old ones)
 *
 * Every placeholder account has an email ending in @demo.bayin.invalid and no password,
 * so none of them can log in. Their avatars are illustrations (a scene from their craft, each in its own style), never faces,
 * and their gallery work is generated pattern, landscape and poster art. Removing those accounts removes everything they posted;
 * the communities the script created are removed too, unless real people have posted in them.
 */
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import type { GalleryCategory, ListingCategory, PostType } from "../src/db/schema";
import sharp from "sharp";
import { processImage } from "../src/lib/media";
import { deleteObjects, objectKeyFromUrl } from "../src/lib/storage";
import { ensureLocalDb } from "./local-db.mjs";
import { AVATARS } from "./avatar-art";
import { forumBanner, forumIcon } from "./forum-art";
import * as art from "./seed-art";

const DOMAIN = "demo.bayin.invalid";
const remove = process.argv.includes("--remove");
const picturesOnly = process.argv.includes("--pictures");
const galleryOnly = process.argv.includes("--gallery");
const listingsOnly = process.argv.includes("--listings");
const forumsOnly = process.argv.includes("--forums");
const avatarsOnly = process.argv.includes("--avatars");

// ─── The people ──────────────────────────────────────────────────────────────
const PEOPLE = [
  { u: "sara_haddad", name: "Sara Haddad", headline: "Documentary photographer", location: "Amman, Jordan", bio: "I photograph ordinary days in the Levant: markets, mosques, kitchens, buses at dawn.", skills: ["Photography", "Photo editing", "Risograph"], interests: ["Photography", "Film & Video"] },
  { u: "yusuf_rahman", name: "Yusuf Rahman", headline: "Architect · heritage & adaptive reuse", location: "Birmingham, UK", bio: "Small buildings for communities. Currently obsessed with shade, timber and courtyards.", skills: ["Architecture", "Timber design", "Drawing"], interests: ["Architecture", "Islamic Art"] },
  { u: "khalid_noor", name: "Khalid Noor", headline: "Calligrapher (thuluth & naskh)", location: "Istanbul, Türkiye", bio: "Student of the reed pen for eleven years. I make my own ink and still fail most sheets.", skills: ["Calligraphy", "Illumination"], interests: ["Islamic Art", "Typography"] },
  { u: "nadia_rahimi", name: "Nadia Rahimi", headline: "Type designer", location: "Toronto, Canada", bio: "Designing Latin–Arabic type families that feel like they were drawn by one hand.", skills: ["Type design", "Branding"], interests: ["Typography", "Graphic Design"] },
  { u: "omar_farouk", name: "Omar Farouk", headline: "Filmmaker & editor", location: "Cairo, Egypt", bio: "Short documentaries from North Africa. I cut everything myself, usually at 2am.", skills: ["Directing", "Editing", "Colour"], interests: ["Film & Video", "Writing"] },
  { u: "fatimazahra", name: "Fatima Zahra Benali", headline: "Interior architect, zellige obsessive", location: "Fes, Morocco", bio: "Trained with a maalem in the old medina. I design interiors around handmade tile.", skills: ["Interior design", "Zellige", "Pattern"], interests: ["Islamic Art", "Architecture"] },
  { u: "bilal_ahmed", name: "Bilal Ahmed", headline: "Product designer", location: "Lahore, Pakistan", bio: "I design apps for charities and small businesses, and I care a lot about forms.", skills: ["UX", "UI design", "Research"], interests: ["Graphic Design", "Programming"] },
  { u: "tariq_hussain", name: "Tariq Hussain", headline: "Developer, building small tools for masjids", location: "Leicester, UK", bio: "Weekend projects for our local masjid that somehow ended up in thirty others.", skills: ["TypeScript", "Raspberry Pi", "Open source"], interests: ["Programming", "Architecture"] },
  { u: "layla_karim", name: "Layla Karim", headline: "Children's book illustrator", location: "Kuala Lumpur, Malaysia", bio: "Gouache, coloured pencil and a lot of date palms. Picture books for curious kids.", skills: ["Illustration", "Gouache", "Storyboarding"], interests: ["Illustration", "Writing"] },
  { u: "hana_mansoor", name: "Hana Mansoor", headline: "Writer & editor", location: "Dubai, UAE", bio: "Essays about food, family and memory. I edit a small online journal on the side.", skills: ["Essays", "Editing"], interests: ["Writing", "Photography"] },
] as const;
type Username = (typeof PEOPLE)[number]["u"];

// ─── Their communities ───────────────────────────────────────────────────────
const COMMUNITIES = [
  { slug: "photography", name: "Photography", category: "Visual arts", color: "#3b5bdb", by: "sara_haddad", description: "Street, documentary, portrait and everything in between. Share work and ask for critique." },
  { slug: "graphic-design", name: "Graphic Design", category: "Design", color: "#1c7ed6", by: "nadia_rahimi", description: "Identity, type, layout and UX. Show the process, not just the final frame." },
  { slug: "islamic-art", name: "Islamic Art & Calligraphy", category: "Craft", color: "#0c8599", by: "khalid_noor", description: "Calligraphy, illumination, geometry and the crafts around them, traditional and contemporary." },
  { slug: "architecture", name: "Architecture", category: "Built environment", color: "#e8590c", by: "yusuf_rahman", description: "Masjids, homes, cities and heritage. Drawings, built work and the arguments in between." },
  { slug: "programming", name: "Programming", category: "Technology", color: "#2b8a3e", by: "tariq_hussain", description: "Code, open source and side projects, especially the ones that serve a community." },
  { slug: "film", name: "Film & Video", category: "Film", color: "#862e9c", by: "omar_farouk", description: "Shorts, documentaries, editing and the business of getting films seen." },
  { slug: "illustration", name: "Illustration", category: "Visual arts", color: "#c2255c", by: "layla_karim", description: "Picture books, editorial, comics and sketchbooks." },
  { slug: "writing", name: "Writing", category: "Writing", color: "#5f3dc4", by: "hana_mansoor", description: "Essays, fiction, poetry and the craft of editing." },
] as const;
type Slug = (typeof COMMUNITIES)[number]["slug"];

// ─── Posts (things people made) and forum posts ──────────────────────────────
type PostSeed = { by: Username; c: Slug; type: PostType; title: string; body: string; tags: string[]; hoursAgo: number; votes: number };
const POSTS: PostSeed[] = [
  { by: "sara_haddad", c: "photography", type: "showcase", hoursAgo: 2, votes: 7, tags: ["photography", "amman", "fajr"], title: "Fajr over the old city", body: "Climbed up to the Citadel at 4:40 to catch first light over Jabal al-Qal'a. Three frames, no edits beyond white balance. The adhan started halfway through the second one and I just stood there." },
  { by: "bilal_ahmed", c: "graphic-design", type: "project", hoursAgo: 5, votes: 6, tags: ["ux", "zakat", "case-study"], title: "Case study: a zakat calculator people actually finish", body: "We cut the flow from nine steps to four, explained nisab in one plain sentence and let people skip the categories that don't apply to them.\n\nCompletion went from **41% to 78%** in the first month. Full write-up with the before and after screens is on my profile." },
  { by: "khalid_noor", c: "islamic-art", type: "showcase", hoursAgo: 9, votes: 9, tags: ["calligraphy", "thuluth"], title: "Surah al-Ikhlas in thuluth, after three weeks of practice sheets", body: "Reed qalam, ink I made from soot and gum arabic, and aharshi paper I sized myself. My teacher marked up forty sheets before this one passed.\n\nHappy to share the exercises if anyone is just starting out." },
  { by: "yusuf_rahman", c: "architecture", type: "project", hoursAgo: 14, votes: 8, tags: ["architecture", "timber", "masjid"], title: "Update: the courtyard shade canopy at our masjid is up", body: "Six months after the first sketch, the timber canopy over the courtyard is built. It brings the paving down by about 9°C at Dhuhr, and the kids have already claimed it.\n\nThe drawings and timber schedule are free for any community that wants to build one." },
  { by: "layla_karim", c: "illustration", type: "showcase", hoursAgo: 20, votes: 5, tags: ["illustration", "picturebook", "gouache"], title: "Spreads from my new picture book about a girl who plants a date palm", body: "Gouache and coloured pencil, fourteen spreads. This is the moment her grandfather shows her the first green shoot. It's out in March with a small press in Penang." },
  { by: "tariq_hussain", c: "programming", type: "project", hoursAgo: 27, votes: 9, tags: ["open-source", "raspberrypi", "masjid"], title: "Open-sourced: a prayer-times display for masjid screens", body: "Runs on a Raspberry Pi and any TV. Iqamah times are editable from a phone, it switches to Jumu'ah mode on Fridays and shows announcements between prayers.\n\nThree masjids in Leicester are running it now. MIT licensed." },
  { by: "nadia_rahimi", c: "graphic-design", type: "project", hoursAgo: 35, votes: 6, tags: ["typography", "arabic", "typedesign"], title: "Huroof Sans 0.9: Persian and Urdu numerals, and a lighter weight", body: "The new version of my Latin–Arabic family adds Persian and Urdu numerals, tabular figures and a Light weight for long reading.\n\nI'm testing it on a bilingual news site this month. Feedback on the Arabic spacing is very welcome." },
  { by: "fatimazahra", c: "islamic-art", type: "showcase", hoursAgo: 46, votes: 8, tags: ["zellige", "morocco", "craft"], title: "A two-metre zellige panel for a riad in Fes", body: "Twelve-pointed star, hand-cut tiles in five colours, a little over 3,000 pieces. Two of us cut for eleven weeks, and the maalem I trained with checked every row." },
  { by: "omar_farouk", c: "film", type: "project", hoursAgo: 58, votes: 4, tags: ["film", "documentary", "shortfilm"], title: "The first cut of 'The Desert Library' is done", body: "Our short about a librarian who drives books between oasis towns. Seventeen minutes, shot over nine days in Siwa.\n\nWe're looking for a sound designer before festival submissions open in February." },
  { by: "hana_mansoor", c: "writing", type: "showcase", hoursAgo: 75, votes: 5, tags: ["writing", "essay", "family"], title: "An essay about my grandmother's recipe notebook", body: "Four thousand words about the margins: the du'as she wrote next to the bread recipes, the neighbours she cooked for, the date of every Eid. It was published in a small online journal this week." },
  { by: "sara_haddad", c: "photography", type: "project", hoursAgo: 96, votes: 7, tags: ["zine", "ramadan", "risograph"], title: "Ramadan Nights is printed", body: "Thirty photos from thirty nights in Amman, now a 64-page risograph zine. Two hundred copies, and everything it makes goes to the food bank at our local masjid." },
  { by: "bilal_ahmed", c: "graphic-design", type: "showcase", hoursAgo: 130, votes: 4, tags: ["ux", "nonprofit", "design"], title: "Redesigned our masjid's donation page", body: "Before: a PDF form. After: one page, three suggested amounts, card and wallet payments, and a receipt that explains where the money goes. Donations doubled in the first month." },
];
const FORUM_POSTS: PostSeed[] = [
  { by: "nadia_rahimi", c: "graphic-design", type: "question", hoursAgo: 3, votes: 6, tags: ["typography", "arabic", "branding"], title: "How do you pair Arabic and Latin type in one brand?", body: "Working on a bilingual identity for a publisher. Do you match the Latin x-height to the Arabic tooth height, or go by visual weight? Any pairings you've seen work well?" },
  { by: "omar_farouk", c: "film", type: "discussion", hoursAgo: 18, votes: 5, tags: ["film", "festivals"], title: "Is it worth paying festival entry fees as a first-time filmmaker?", body: "Fees add up fast, $40 to $90 each. I've heard both \"submit everywhere\" and \"pick five that fit\". What actually worked for you?" },
  { by: "yusuf_rahman", c: "architecture", type: "idea", hoursAgo: 40, votes: 7, tags: ["architecture", "open-source", "masjid"], title: "A shared library of masjid drawings anyone can build from", body: "Most small masjids are designed from scratch, even though they all face the same problems: ablution areas, shoe storage, and sisters' spaces that aren't an afterthought.\n\nWhat if we kept an open set of drawings and details? I'd start with ours." },
  { by: "tariq_hussain", c: "programming", type: "resource", hoursAgo: 70, votes: 6, tags: ["prayer-times", "reference"], title: "Cheat sheet: prayer-time calculation methods and high-latitude rules", body: "What I keep pinned for my own projects:\n\n- **MWL, ISNA, Umm al-Qura, Egyptian**: which fajr and isha angles each uses, and where each is common\n- **High latitudes**: middle of the night, one-seventh and angle-based rules, and when summer isha breaks each one\n- **Asr**: the standard and Hanafi shadow lengths\n\nCorrections welcome." },
];
const REPLIES: { on: string; by: Username; body: string }[] = [
  { on: "How do you pair Arabic and Latin type in one brand?", by: "khalid_noor", body: "Match visual weight first. If the Arabic looks lighter at the same size, bump it 10 to 15% rather than forcing the heights to line up." },
  { on: "How do you pair Arabic and Latin type in one brand?", by: "hana_mansoor", body: "From the reader's side: give the Arabic more line height than you think it needs. Cramped Arabic is the first thing I notice." },
  { on: "How do you pair Arabic and Latin type in one brand?", by: "bilal_ahmed", body: "We set a shared baseline grid and let each script keep its own leading. Saved us a lot of fiddling." },
  { on: "Is it worth paying festival entry fees as a first-time filmmaker?", by: "sara_haddad", body: "Pick five that actually screen work like yours. I wasted a year of fees on the big names." },
  { on: "Is it worth paying festival entry fees as a first-time filmmaker?", by: "hana_mansoor", body: "A lot of festivals waive the fee for first films if you email and ask. Worth a try every time." },
  { on: "A shared library of masjid drawings anyone can build from", by: "fatimazahra", body: "Yes please, and plan the sisters' entrance and wudu area from day one. I'd contribute tile and finish details." },
  { on: "A shared library of masjid drawings anyone can build from", by: "tariq_hussain", body: "Happy to build the site: drawings, a clear licence, and a way to post photos of built versions." },
  { on: "Cheat sheet: prayer-time calculation methods and high-latitude rules", by: "omar_farouk", body: "Saved. The high-latitude part settles an argument our masjid had all summer." },
  { on: "Cheat sheet: prayer-time calculation methods and high-latitude rules", by: "yusuf_rahman", body: "Could you add the Maghrib offsets some masjids use? A few here add three minutes to be safe." },
  { on: "Fajr over the old city", by: "omar_farouk", body: "The light in the second frame is unreal." },
  { on: "Update: the courtyard shade canopy at our masjid is up", by: "fatimazahra", body: "Beautiful. How are you dealing with rain runoff?" },
  { on: "Open-sourced: a prayer-times display for masjid screens", by: "bilal_ahmed", body: "Setting it up at our masjid in Lahore next week, in sha Allah." },
];

// ─── Directory listings ──────────────────────────────────────────────────────
type ListingSeed = { by: Username; slug: string; name: string; tagline: string; description: string; category: ListingCategory; location: string | null; tags: string[]; featured: boolean; daysAgo: number; votes: number };
const LISTINGS: ListingSeed[] = [
  { by: "nadia_rahimi", slug: "mihrab-studio", name: "Mihrab Studio", category: "studio", location: "Toronto, Canada", featured: true, daysAgo: 3, votes: 9, tags: ["branding", "wayfinding", "identity"], tagline: "Identity and wayfinding for mosques, museums and cultural centres.", description: "A two-person studio designing bilingual identities, signage and wayfinding systems. We work in Arabic and Latin from the first sketch." },
  { by: "layla_karim", slug: "layla-karim-illustration", name: "Layla Karim Illustration", category: "creator", location: "Kuala Lumpur, Malaysia", featured: true, daysAgo: 6, votes: 8, tags: ["illustration", "picturebooks", "editorial"], tagline: "Picture books and editorial illustration for young readers.", description: "Gouache and coloured pencil illustration for publishers, magazines and charities. Open for commissions from spring." },
  { by: "tariq_hussain", slug: "waqt", name: "Waqt", category: "product", location: null, featured: false, daysAgo: 9, votes: 7, tags: ["app", "prayer-times", "productivity"], tagline: "A calendar that plans your day around the five prayers.", description: "Waqt puts the prayer times into your calendar and moves your focus blocks around them, so meetings stop landing on Asr." },
  { by: "bilal_ahmed", slug: "barakah-collective", name: "Barakah Collective", category: "agency", location: "Lahore, Pakistan", featured: false, daysAgo: 12, votes: 5, tags: ["web", "charity", "ux"], tagline: "Websites and donation flows for masjids and Muslim charities.", description: "A small team of designers and developers. We build fast, accessible sites and donation pages, and we keep our rates low for masjids." },
  { by: "hana_mansoor", slug: "the-makers-majlis", name: "The Makers' Majlis", category: "organization", location: "Dubai, UAE", featured: false, daysAgo: 15, votes: 6, tags: ["community", "meetups"], tagline: "Monthly meetups for Muslim makers: show your work, get feedback, eat together.", description: "Every first Saturday. Bring something you're working on, finished or not. Dinner is shared and the critique is kind." },
  { by: "fatimazahra", slug: "zellige-atlas", name: "Zellige Atlas", category: "resource", location: null, featured: false, daysAgo: 18, votes: 7, tags: ["zellige", "patterns", "geometry"], tagline: "An open catalogue of Moroccan zellige patterns with construction drawings.", description: "Forty patterns so far, each with a step-by-step construction, the tile shapes and a photo of where it was found. Free to use." },
  { by: "sara_haddad", slug: "sara-haddad-photography", name: "Sara Haddad Photography", category: "creator", location: "Amman, Jordan", featured: false, daysAgo: 21, votes: 4, tags: ["photography", "documentary", "editorial"], tagline: "Documentary and editorial photography across the Levant.", description: "Available for editorial assignments, NGOs and long-term documentary projects in Jordan, Palestine and Lebanon." },
  { by: "omar_farouk", slug: "siwa-pictures", name: "Siwa Pictures", category: "studio", location: "Cairo, Egypt", featured: false, daysAgo: 25, votes: 3, tags: ["film", "documentary"], tagline: "Independent documentaries from North Africa.", description: "A small production company making short documentaries about people who keep places alive." },
];

// ─── Run ─────────────────────────────────────────────────────────────────────
// ─── Their pictures ──────────────────────────────────────────────────────────
// Illustrated, never a face: each avatar is a small scene from the person's craft, in its own style
// (see avatar-art.ts), and each profile banner is one of the generated patterns.
type Palette = art.Palette;

const PICTURES: Record<Username, { palette: keyof typeof art.PALETTES; banner: (p: Palette, seed: number) => string }> = {
  sara_haddad: { palette: "terracotta", banner: (p, s) => art.dunes(p, 1500, 500, s) },
  yusuf_rahman: { palette: "sand", banner: (p, s) => art.arches(p, 1500, 500, s) },
  khalid_noor: { palette: "lapis", banner: (p, s) => art.rosette(p, 1500, 500, s) },
  nadia_rahimi: { palette: "plum", banner: (p, s) => art.blobs(p, 1500, 500, s) },
  omar_farouk: { palette: "night", banner: (p, s) => art.skyline(p, 1500, 500, s) },
  fatimazahra: { palette: "teal", banner: (p, s) => art.starLattice(p, 1500, 500, s) },
  bilal_ahmed: { palette: "sea", banner: (p, s) => art.blobs(p, 1500, 500, s) },
  tariq_hussain: { palette: "emerald", banner: (p, s) => art.starLattice(p, 1500, 500, s) },
  layla_karim: { palette: "saffron", banner: (p, s) => art.dunes(p, 1500, 500, s) },
  hana_mansoor: { palette: "rose", banner: (p, s) => art.mountains(p, 1500, 500, s) },
};

// ─── Their gallery work: generated art (patterns, landscapes, posters, screens), never photos of people ───
type GallerySeed = { by: Username; cat: GalleryCategory; title: string; description: string; tags: string[]; hoursAgo: number; likes: number; w: number; h: number; art: () => string };
const P = art.PALETTES;
const GALLERY: GallerySeed[] = [
  { by: "fatimazahra", cat: "artwork", title: "Khatam study in lapis", description: "An eight-pointed star lattice, drawn by hand and then traced for a riad floor.", tags: ["geometry", "zellige"], hoursAgo: 5, likes: 7, w: 1200, h: 1500, art: () => art.starLattice(P.lapis!, 1200, 1500, 101) },
  { by: "sara_haddad", cat: "photography", title: "Wadi Rum at dusk", description: "Twenty minutes after sunset, from the top of the ridge.", tags: ["landscape", "jordan"], hoursAgo: 11, likes: 8, w: 1200, h: 1600, art: () => art.dunes(P.sand!, 1200, 1600, 102) },
  { by: "yusuf_rahman", cat: "architecture", title: "Arcade, late afternoon", description: "Studies of light through a courtyard arcade for the community centre scheme.", tags: ["arches", "light"], hoursAgo: 20, likes: 6, w: 1600, h: 1100, art: () => art.arches(P.terracotta!, 1600, 1100, 103) },
  { by: "khalid_noor", cat: "calligraphy", title: "Bismillah study", description: "Thuluth, ink on paper. The ninth attempt this week.", tags: ["thuluth", "arabic"], hoursAgo: 29, likes: 9, w: 1600, h: 1000, art: () => art.typeSpecimen(P.sand!, 1600, 1000, 104, "بسم الله", "Thuluth study · ink on paper", true) },
  { by: "nadia_rahimi", cat: "typography", title: "Huroof specimen", description: "The Arabic regular weight of a Latin–Arabic family in progress.", tags: ["type", "arabic"], hoursAgo: 40, likes: 7, w: 1400, h: 1000, art: () => art.typeSpecimen(P.lapis!, 1400, 1000, 105, "حروف", "Huroof Regular", true) },
  { by: "layla_karim", cat: "illustration", title: "Moonrise over the palms", description: "A spread from the picture book I'm finishing: gouache and coloured pencil.", tags: ["picture-book", "night"], hoursAgo: 52, likes: 8, w: 1600, h: 1100, art: () => art.mountains(P.night!, 1600, 1100, 106) },
  { by: "bilal_ahmed", cat: "ui-ux", title: "Sadaqa: giving flow", description: "Home screen for a small charity's giving app, after three rounds of testing.", tags: ["mobile", "charity"], hoursAgo: 64, likes: 5, w: 1400, h: 1400, art: () => art.uiMock(P.emerald!, 1400, 1400, 107, "Sadaqa") },
  { by: "tariq_hussain", cat: "experimental", title: "Generative tiles, set B", description: "Rosettes generated from one rule, for the open pattern library.", tags: ["generative", "open-source"], hoursAgo: 77, likes: 6, w: 1200, h: 1200, art: () => art.rosette(P.teal!, 1200, 1200, 108) },
  { by: "hana_mansoor", cat: "graphic-design", title: "Poetry night flyer", description: "For our journal's first reading night.", tags: ["poster", "poetry"], hoursAgo: 90, likes: 5, w: 1200, h: 1600, art: () => art.poster(P.plum!, 1200, 1600, 109, "VERSE", "An evening of poetry · Dubai") },
  { by: "omar_farouk", cat: "photography", title: "Night over the old city", description: "A still from the short I'm cutting about Cairo's night bakeries.", tags: ["film-still", "night"], hoursAgo: 104, likes: 7, w: 1600, h: 1067, art: () => art.skyline(P.night!, 1600, 1067, 110) },
  { by: "fatimazahra", cat: "artwork", title: "Sixteen-fold rosette", description: "A ceiling rosette, coloured for a client's majlis.", tags: ["geometry", "rosette"], hoursAgo: 120, likes: 6, w: 1200, h: 1200, art: () => art.rosette(P.saffron!, 1200, 1200, 111) },
  { by: "layla_karim", cat: "illustration", title: "Rose garden study", description: "Texture tests for the endpapers.", tags: ["colour", "texture"], hoursAgo: 140, likes: 4, w: 1200, h: 1500, art: () => art.blobs(P.rose!, 1200, 1500, 112) },
];

/** Gives every demo person without a picture an avatar and a banner. */
async function addPictures() {
  const people = await client<{ id: string; username: Username }[]>`
    select id, username from users where email like ${"%@" + DOMAIN} and avatar_url is null`;
  for (const [i, person] of people.entries()) {
    const pic = PICTURES[person.username];
    if (!pic) continue;
    const p = art.PALETTES[pic.palette];
    const png = (svg: string) => sharp(Buffer.from(svg)).png().toBuffer();
    const avatar = await processImage(await png(AVATARS[person.username]!()), "avatar", person.id);
    const cover = await processImage(await png(pic.banner(p, 70 + i)), "cover", person.id);
    await client`update users set avatar_url = ${avatar.url}, cover_url = ${cover.url} where id = ${person.id}`;
  }
  // Their directory listings get a logo in the owner's colours.
  const listings = await client<{ id: string; name: string; owner_id: string; username: Username }[]>`
    select l.id, l.name, l.owner_id, u.username from listings l join users u on u.id = l.owner_id
    where u.email like ${"%@" + DOMAIN} and l.logo_url is null`;
  for (const [i, l] of listings.entries()) {
    const pic = PICTURES[l.username];
    if (!pic) continue;
    const png = await sharp(Buffer.from(art.logo(art.PALETTES[pic.palette], 300 + i, l.name.slice(0, 1).toUpperCase()))).png().toBuffer();
    const logo = await processImage(png, "logo", l.owner_id);
    await client`update listings set logo_url = ${logo.url} where id = ${l.id}`;
  }
  return people.length;
}

/** Deletes the stored files behind the demo people's avatars and banners. */
async function removePictures() {
  const rows = await client<{ avatar_url: string | null; cover_url: string | null }[]>`
    select avatar_url, cover_url from users where email like ${"%@" + DOMAIN}`;
  const logos = await client<{ logo_url: string | null }[]>`
    select l.logo_url from listings l join users u on u.id = l.owner_id where u.email like ${"%@" + DOMAIN}`;
  const keys = [...rows.flatMap((r) => [r.avatar_url, r.cover_url]), ...logos.map((l) => l.logo_url)]
    .map((url) => (url ? objectKeyFromUrl(url) : null))
    .filter((key): key is string => !!key)
    .flatMap((key) => [key, key.replace(/\.webp$/, "_t.webp")]); // banners also have a thumbnail
  await deleteObjects(keys);
  return rows.filter((r) => r.avatar_url).length;
}

/** Redraws every demo account's avatar with the current artwork and deletes the old files. Returns how many. */
async function replaceAvatars() {
  const people = await client<{ id: string; username: Username; avatar_url: string | null }[]>`
    select id, username, avatar_url from users where email like ${"%@" + DOMAIN}`;
  const old: string[] = [];
  let n = 0;
  for (const person of people) {
    const draw = AVATARS[person.username];
    if (!draw) continue;
    const avatar = await processImage(await sharp(Buffer.from(draw())).png().toBuffer(), "avatar", person.id);
    await client`update users set avatar_url = ${avatar.url} where id = ${person.id}`;
    if (person.avatar_url) old.push(person.avatar_url);
    n++;
  }
  // Files last: if storage fails, everyone already has their new picture.
  await deleteObjects(old.map((url) => objectKeyFromUrl(url)).filter((key): key is string => !!key));
  return n;
}

/** Gives the demo forums that are missing one an icon and a banner (see forum-art.ts). Returns how many it changed. */
async function addForumArt() {
  const rows = await client<{ id: string; slug: string; color: string; icon_url: string | null; banner_url: string | null; created_by: string | null }[]>`
    select id, slug, color, icon_url, banner_url, created_by from communities
    where slug in ${client(COMMUNITIES.map((c) => c.slug))} and (icon_url is null or banner_url is null)`;
  const png = (svg: string) => sharp(Buffer.from(svg)).png().toBuffer();
  let changed = 0;
  for (const c of rows) {
    const iconSvg = forumIcon(c.slug, c.color);
    const bannerSvg = forumBanner(c.slug, c.color, 4100 + COMMUNITIES.findIndex((x) => x.slug === c.slug));
    if (!iconSvg || !bannerSvg) continue;
    // Stored under the forum's creator, like an upload from its settings page.
    const owner = c.created_by ?? c.id;
    const iconUrl = c.icon_url ?? (await processImage(await png(iconSvg), "logo", owner)).url;
    const bannerUrl = c.banner_url ?? (await processImage(await png(bannerSvg), "cover", owner)).url;
    await client`update communities set icon_url = ${iconUrl}, banner_url = ${bannerUrl} where id = ${c.id}`;
    changed++;
  }
  return changed;
}

/** Adds the demo people's gallery work (pictures rendered and stored like uploads), with likes from the others. */
async function addGallery() {
  const people = await client<{ id: string; username: Username }[]>`select id, username from users where email like ${"%@" + DOMAIN}`;
  const ids = new Map<string, string>(people.map((p) => [p.username, p.id]));
  const [{ n }] = await client<{ n: number }[]>`select count(*)::int as n from gallery_items where author_id in ${client([...ids.values()])}`;
  if (n > 0 || !ids.size) return 0;
  let added = 0;
  for (const g of GALLERY) {
    const authorId = ids.get(g.by);
    if (!authorId) continue;
    const media = await processImage(await sharp(Buffer.from(g.art())).png().toBuffer(), "media", authorId);
    const createdAt = hoursAgo(g.hoursAgo);
    const [row] = await db
      .insert(schema.galleryItems)
      .values({ authorId, title: g.title, description: g.description, category: g.cat, media, tags: g.tags, createdAt, updatedAt: createdAt })
      .returning({ id: schema.galleryItems.id });
    const likers = pickVoters(g.by, g.likes, ids);
    if (likers.length) await db.insert(schema.galleryLikes).values(likers.map((userId) => ({ itemId: row!.id, userId, createdAt })));
    added++;
  }
  await client`update gallery_items g set like_count = (select count(*) from gallery_likes l where l.item_id = g.id)
    where g.author_id in ${client([...ids.values()])}`;
  return added;
}

/** Deletes the stored files behind the demo people's gallery work. */
async function removeGalleryFiles() {
  const rows = await client<{ media: { url: string; thumbUrl?: string }; extra_media: { url: string; thumbUrl?: string }[] }[]>`
    select g.media, g.extra_media from gallery_items g join users u on u.id = g.author_id where u.email like ${"%@" + DOMAIN}`;
  const keys = rows
    .flatMap((r) => [r.media, ...(r.extra_media ?? [])])
    .flatMap((m) => [m.url, m.thumbUrl])
    .map((url) => (url ? objectKeyFromUrl(url) : null))
    .filter((key): key is string => !!key);
  await deleteObjects(keys);
  return rows.length;
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);
// A fixed shuffle, so votes land the same way on every run.
let state = 20261208;
const rand = () => ((state = (state * 1103515245 + 12345) % 2147483648) / 2147483648);
const pickVoters = (exclude: string, n: number, ids: Map<string, string>) =>
  [...ids.entries()].filter(([u]) => u !== exclude).sort(() => rand() - 0.5).slice(0, n).map(([, id]) => id);

const stop = await ensureLocalDb({ quiet: true });
const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 2, onnotice: () => {} });
const db = drizzle(client, { schema });
const host = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {
    return "?";
  }
})();

try {
  if (picturesOnly) {
    console.log(`[demo] Added pictures for ${await addPictures()} placeholder accounts (and logos for their listings) in ${host}.`);
  } else if (galleryOnly) {
    const added = await addGallery();
    console.log(added ? `[demo] Added ${added} pieces of gallery work by the placeholder accounts in ${host}.` : `[demo] The placeholder accounts in ${host} already have gallery work (or there are none).`);
  } else if (avatarsOnly) {
    const n = await replaceAvatars();
    console.log(`[demo] Gave ${n} placeholder account${n === 1 ? "" : "s"} a new profile picture.`);
  } else if (forumsOnly) {
    const n = await addForumArt();
    console.log(n ? `[demo] Gave ${n} demo forum${n === 1 ? "" : "s"} an icon and a banner.` : "[demo] The demo forums already have pictures (or there are none).");
  } else if (listingsOnly) {
    const logos = await client<{ logo_url: string | null }[]>`
      select l.logo_url from listings l join users u on u.id = l.owner_id where u.email like ${"%@" + DOMAIN}`;
    const gone = await client`delete from listings l using users u where u.id = l.owner_id and u.email like ${"%@" + DOMAIN} returning l.id`;
    // Real people's saves of them (upvotes go with the listings).
    await client`delete from saves where target_type = 'listing' and target_id not in (select id from listings)`;
    // Files last: if storage fails, the listings are still gone and only unused files are left behind.
    await deleteObjects(logos.map((l) => (l.logo_url ? objectKeyFromUrl(l.logo_url) : null)).filter((key): key is string => !!key));
    console.log(`[demo] Removed ${gone.length} placeholder listings and their logos. The placeholder accounts and the rest of their content are still there.`);
  } else if (remove) {
    const pictures = await removePictures();
    const works = await removeGalleryFiles();
    const gone = await client`delete from users where email like ${"%@" + DOMAIN} returning id`;
    // Their communities, only if nobody else has posted in them (the creator is already cleared).
    const slugs = COMMUNITIES.map((c) => c.slug);
    const empty = await client<{ slug: string; icon_url: string | null; banner_url: string | null }[]>`
      delete from communities c where c.slug in ${client(slugs)} and c.created_by is null
      and not exists (select 1 from posts p where p.community_id = c.id) returning slug, icon_url, banner_url`;
    // Their icons and banners (banners also have a thumbnail).
    await deleteObjects(
      empty
        .flatMap((c) => [c.icon_url, c.banner_url])
        .map((url) => (url ? objectKeyFromUrl(url) : null))
        .filter((key): key is string => !!key)
        .flatMap((key) => [key, key.replace(/\.webp$/, "_t.webp")]),
    );
    // Real people's replies to, and saves of, the posts and listings that just went.
    await client`delete from comments where (target_type = 'post' and target_id not in (select id from posts))
      or (target_type = 'gallery' and target_id not in (select id from gallery_items))`;
    await client`delete from saves where (target_type = 'post' and target_id not in (select id from posts))
      or (target_type = 'listing' and target_id not in (select id from listings))
      or (target_type = 'gallery' and target_id not in (select id from gallery_items))`;
    await client`update communities c set member_count = (select count(*) from community_members m where m.community_id = c.id)`;
    console.log(
      `[demo] Removed ${gone.length} placeholder accounts (and everything they posted, ${pictures} sets of pictures and ${works} pieces of gallery work) and ${empty.length} empty communities from ${host}.`,
    );
  } else {
    const [{ n }] = await client`select count(*)::int as n from users where email like ${"%@" + DOMAIN}`;
    if (n > 0) {
      console.log(`[demo] Placeholder content is already in ${host}. Run with --remove first to add it again.`);
    } else {
      console.log(`[demo] Adding placeholder content to ${host}…`);
      await db.transaction(async (tx) => {
        const ids = new Map<string, string>();
        for (const [i, p] of PEOPLE.entries()) {
          const [row] = await tx
            .insert(schema.users)
            .values({
              email: `${p.u}@${DOMAIN}`,
              passwordHash: null,
              username: p.u,
              displayName: p.name,
              headline: p.headline,
              bio: p.bio,
              location: p.location,
              skills: [...p.skills],
              interests: [...p.interests],
              onboarded: true,
              createdAt: hoursAgo(24 * (40 + i * 3)),
            })
            .returning({ id: schema.users.id });
          ids.set(p.u, row!.id);
        }

        // Communities: reuse one with the same address if it already exists.
        const communityIds = new Map<string, string>();
        for (const c of COMMUNITIES) {
          const [existing] = await tx.select({ id: schema.communities.id }).from(schema.communities).where(sql`slug = ${c.slug}`);
          const id =
            existing?.id ??
            (
              await tx
                .insert(schema.communities)
                .values({ slug: c.slug, name: c.name, description: c.description, category: c.category, color: c.color, createdBy: ids.get(c.by)!, createdAt: hoursAgo(24 * 35) })
                .returning({ id: schema.communities.id })
            )[0]!.id;
          communityIds.set(c.slug, id);
          await tx.insert(schema.communityMembers).values({ communityId: id, userId: ids.get(c.by)!, role: existing ? "member" : "moderator" }).onConflictDoNothing();
        }

        // Everyone joins the communities that match their interests.
        const INTEREST_TO_SLUG: Record<string, Slug> = {
          Photography: "photography",
          "Film & Video": "film",
          Architecture: "architecture",
          "Islamic Art": "islamic-art",
          Typography: "graphic-design",
          "Graphic Design": "graphic-design",
          Programming: "programming",
          Illustration: "illustration",
          Writing: "writing",
        };
        for (const p of PEOPLE) {
          for (const interest of p.interests) {
            const slug = INTEREST_TO_SLUG[interest];
            if (slug) await tx.insert(schema.communityMembers).values({ communityId: communityIds.get(slug)!, userId: ids.get(p.u)! }).onConflictDoNothing();
          }
        }

        const postIds = new Map<string, string>();
        for (const p of [...POSTS, ...FORUM_POSTS]) {
          const authorId = ids.get(p.by)!;
          const communityId = communityIds.get(p.c)!;
          await tx.insert(schema.communityMembers).values({ communityId, userId: authorId }).onConflictDoNothing();
          const createdAt = hoursAgo(p.hoursAgo);
          const [row] = await tx
            .insert(schema.posts)
            .values({ communityId, authorId, type: p.type, title: p.title, body: p.body, tags: p.tags, createdAt })
            .returning({ id: schema.posts.id });
          postIds.set(p.title, row!.id);
          const voters = pickVoters(p.by, p.votes, ids);
          if (voters.length) {
            await tx.insert(schema.postVotes).values(
              voters.map((userId, k) => ({ postId: row!.id, userId, value: 1, createdAt: new Date(createdAt.getTime() + (k + 1) * 600_000) })),
            );
          }
        }

        for (const [k, r] of REPLIES.entries()) {
          const postId = postIds.get(r.on)!;
          const post = [...POSTS, ...FORUM_POSTS].find((p) => p.title === r.on)!;
          await tx.insert(schema.comments).values({
            targetType: "post",
            targetId: postId,
            authorId: ids.get(r.by)!,
            body: r.body,
            createdAt: hoursAgo(Math.max(post.hoursAgo - 0.5 - (k % 3), 0.1)),
          });
        }

        for (const l of LISTINGS) {
          const createdAt = hoursAgo(24 * l.daysAgo);
          const [row] = await tx
            .insert(schema.listings)
            .values({
              ownerId: ids.get(l.by)!,
              slug: l.slug,
              name: l.name,
              tagline: l.tagline,
              description: l.description,
              category: l.category,
              location: l.location,
              tags: l.tags,
              featured: l.featured,
              createdAt,
              updatedAt: createdAt,
            })
            .onConflictDoNothing()
            .returning({ id: schema.listings.id });
          if (!row) continue; // that address is already taken by a real listing
          const voters = pickVoters(l.by, l.votes, ids);
          if (voters.length) await tx.insert(schema.listingUpvotes).values(voters.map((userId) => ({ listingId: row.id, userId, createdAt })));
        }

        // Keep the stored counts in step with the rows just added.
        const mine = [...postIds.values()];
        await tx.execute(sql`update posts p set
            upvotes = (select count(*) from post_votes v where v.post_id = p.id and v.value > 0),
            downvotes = (select count(*) from post_votes v where v.post_id = p.id and v.value < 0),
            score = coalesce((select sum(v.value) from post_votes v where v.post_id = p.id), 0),
            comment_count = (select count(*) from comments c where c.target_type = 'post' and c.target_id = p.id and c.deleted_at is null)
          where p.id in (${sql.join(mine.map((id) => sql`${id}`), sql`, `)})`);
        await tx.execute(sql`update listings l set upvote_count = (select count(*) from listing_upvotes u where u.listing_id = l.id) + l.seeded_upvotes
          where l.owner_id in (select id from users where email like ${"%@" + DOMAIN})`);
        await tx.execute(sql`update communities c set member_count = (select count(*) from community_members m where m.community_id = c.id)
          where c.id in (${sql.join([...communityIds.values()].map((id) => sql`${id}`), sql`, `)})`);
      });
      const pictures = await addPictures();
      const works = await addGallery();
      await addForumArt();
      console.log(
        `[demo] Added ${PEOPLE.length} people (${pictures} with pictures), ${POSTS.length} posts, ${FORUM_POSTS.length} forum posts, ${LISTINGS.length} listings, ${works} pieces of gallery work and ${REPLIES.length} replies to ${host}.`,
      );
    }
  }
} finally {
  await client.end();
  await stop?.();
}
