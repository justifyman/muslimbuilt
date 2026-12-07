// Applies the SQL migrations in ./drizzle to DATABASE_URL.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { ensureLocalDb } from "./local-db.mjs";

export async function runMigrations() {
  const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, onnotice: () => {} });
  try {
    await migrate(drizzle(sql), { migrationsFolder: "./drizzle" });
    console.log("[db] Migrations up to date");
  } finally {
    await sql.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const stop = await ensureLocalDb();
  try {
    await runMigrations();
  } finally {
    await stop?.();
  }
}
