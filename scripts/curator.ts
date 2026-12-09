/**
 * The official @muslimbuilt account that the seeding scripts add things under: the directory's apps
 * (directory-apps.mts) and c/general (general-forum.mts). It has no password, so nobody can log in as it;
 * admins can still edit or delete what it owns.
 */
import { count, eq } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "../src/db/schema";

type Db = PostgresJsDatabase<typeof schema>;

export const CURATOR = {
  email: "curator@muslimbuilt.invalid",
  username: "muslimbuilt",
  displayName: "muslimbuilt",
  headline: "Picks for the directory",
  bio: "The official muslimbuilt account. We list well-known apps and resources made by Muslims so the directory is useful from day one. If you make one of them and want to manage its listing, get in touch.",
};

/** The curator's id, or undefined if the account isn't there. */
export async function findCurator(db: Db) {
  const [row] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, CURATOR.email));
  return row?.id;
}

/** The curator's id, creating the account first if it isn't there. Refuses if someone else has the username. */
export async function ensureCurator(db: Db) {
  const existing = await findCurator(db);
  if (existing) return existing;
  const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.username, CURATOR.username));
  if (taken) throw new Error(`The username "${CURATOR.username}" already belongs to another account; not adding anything.`);
  const [created] = await db
    .insert(schema.users)
    .values({ ...CURATOR, passwordHash: null, onboarded: true })
    .returning({ id: schema.users.id });
  console.log(`Created the curator account @${CURATOR.username}.`);
  return created!.id;
}

/**
 * Deletes the curator account once it lists nothing and runs no forum, so taking out one script's content
 * never pulls the account from under the other's.
 */
export async function removeCuratorIfUnused(db: Db, id: string) {
  const [{ listings }] = await db.select({ listings: count() }).from(schema.listings).where(eq(schema.listings.ownerId, id));
  const [{ forums }] = await db.select({ forums: count() }).from(schema.communities).where(eq(schema.communities.createdBy, id));
  if (listings === 0 && forums === 0) {
    await db.delete(schema.users).where(eq(schema.users.id, id));
    console.log("Removed the curator account.");
  } else {
    const what = [listings ? `${listings} listing${listings === 1 ? "" : "s"}` : "", forums ? `${forums} forum${forums === 1 ? "" : "s"}` : ""].filter(Boolean);
    console.log(`Kept the curator account: it still has ${what.join(" and ")}.`);
  }
}
