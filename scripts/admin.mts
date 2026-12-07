// Account maintenance from the command line, for the jobs that would otherwise need
// hand-written SQL (there is no email provider, so no self-service password reset).
//
//   npm run admin -- promote <username>         make someone an admin
//   npm run admin -- demote <username>          back to a regular member
//   npm run admin -- reset-password <username>  set a random temporary password and sign them out everywhere
//
// Uses DATABASE_URL, so it works against the local database or Supabase alike.
import { randomBytes } from "node:crypto";
import postgres from "postgres";
import { hashPassword } from "../src/lib/password";
import { ensureLocalDb } from "./local-db.mjs";

const [command, username] = process.argv.slice(2);
const usage = "Usage: npm run admin -- <promote|demote|reset-password> <username>";
if (!command || !username || !["promote", "demote", "reset-password"].includes(command)) {
  console.error(usage);
  process.exit(1);
}

const stop = await ensureLocalDb({ quiet: true });
const sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1, onnotice: () => {} });

try {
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
} finally {
  await sql.end();
  await stop?.();
}
