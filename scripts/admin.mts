// Account maintenance from the command line, for the jobs that would otherwise need
// hand-written SQL (there is no email provider, so no self-service password reset).
//
//   npm run admin -- promote <username>         make someone an admin
//   npm run admin -- demote <username>          back to a regular member
//   npm run admin -- reset-password <username>  set a random temporary password and sign them out everywhere
//   npm run admin -- create <username> [name]    add a ready-to-use account with a random password (e.g. one
//                                               shared by hackathon judges); it skips onboarding
//
// Uses DATABASE_URL, so it works against the local database or Supabase alike.
import { randomBytes } from "node:crypto";
import postgres from "postgres";
import { shortId } from "../src/lib/ids";
import { hashPassword } from "../src/lib/password";
import { USERNAME_RE, isReservedUsername } from "../src/lib/validation";
import { ensureLocalDb } from "./local-db.mjs";

const [command, username, ...nameWords] = process.argv.slice(2);
const usage = "Usage: npm run admin -- <promote|demote|reset-password> <username>\n       npm run admin -- create <username> [display name]";
if (!command || !username || !["promote", "demote", "reset-password", "create"].includes(command)) {
  console.error(usage);
  process.exit(1);
}

/** A random password that's easy to read out and type: no 0/O, 1/l/I. */
function readablePassword(length = 14) {
  const alphabet = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return [...randomBytes(length)].map((b) => alphabet[b % alphabet.length]).join("");
}

const stop = await ensureLocalDb({ quiet: true });
const sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1, onnotice: () => {} });

try {
  if (command === "create") {
    const name = username.toLowerCase();
    const displayName = nameWords.join(" ").trim() || name;
    if (!USERNAME_RE.test(name) || isReservedUsername(name)) {
      console.error(`"${name}" isn't a username people can sign up with: 3–24 lowercase letters, numbers or underscores, not reserved.`);
      process.exitCode = 1;
    } else if ((await sql`select 1 from users where lower(username) = ${name}`).length) {
      console.error(`The username "${name}" is taken. Use reset-password to give it a new one.`);
      process.exitCode = 1;
    } else {
      const password = readablePassword();
      // No inbox behind it: they sign in with the username. The .invalid domain can never be a real address.
      await sql`insert into users (id, email, username, display_name, password_hash, onboarded)
        values (${shortId()}, ${`${name}@accounts.muslimbuilt.invalid`}, ${name}, ${displayName}, ${await hashPassword(password)}, true)`;
      console.log(`Created @${name} (${displayName}).`);
      console.log(`Username: ${name}`);
      console.log(`Password: ${password}`);
    }
  } else {
    await manage();
  }
} finally {
  await sql.end();
  await stop?.();
}

/** promote, demote and reset-password, on an existing account. */
async function manage() {
  const [user] = await sql<{ id: string; username: string; role: string }[]>`
    select id, username, role from users where lower(username) = lower(${username})`;
  if (!user) {
    console.error(`No user named "${username}".`);
    process.exitCode = 1;
  } else if (command === "promote" || command === "demote") {
    const role = command === "promote" ? "admin" : "member";
    await sql`update users set role = ${role} where id = ${user.id}`;
    console.log(`@${user.username} is now ${role === "admin" ? "an admin" : "a regular member"}.`);
  } else {
    const temporary = randomBytes(9).toString("base64url");
    const hash = await hashPassword(temporary);
    await sql.begin(async (tx) => {
      await tx`update users set password_hash = ${hash} where id = ${user.id}`;
      await tx`delete from sessions where user_id = ${user.id}`;
    });
    console.log(`Temporary password for @${user.username}: ${temporary}`);
    console.log("They have been signed out everywhere. Ask them to change it in Settings after signing in.");
  }
}
