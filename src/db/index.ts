import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local (local embedded Postgres) or point it at your Supabase database.",
    );
  }
  // `prepare: false` keeps us compatible with Supabase's transaction pooler (pgbouncer).
  return postgres(url, { prepare: false, max: 10, idle_timeout: 20 });
}

// Re-use one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __bayinSql?: ReturnType<typeof postgres> };
const client = globalForDb.__bayinSql ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.__bayinSql = client;

export const db = drizzle(client, { schema, casing: undefined });
export type DB = typeof db;
export { schema };
