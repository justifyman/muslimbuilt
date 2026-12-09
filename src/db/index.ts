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
  // Supabase's poolers (Supavisor, *.pooler.supabase.com) shape how we talk to the database:
  // - They answer queries sent on a busy connection (pipelined) one at a time, and the transaction
  //   pooler (port 6543) before Supavisor 2.10 not at all, which left pages loading forever. So
  //   there each connection runs one query at a time, and the pool keeps enough connections open
  //   for a page's queries to run side by side. (The session pooler allows ~15 clients in all,
  //   so the pool stays at 10 there; the transaction pooler allows hundreds.)
  // - The transaction pooler can't keep prepared statements, so they're off there. Elsewhere (the
  //   session pooler on port 5432, a direct connection, the local database) they halve the time
  //   of every query with parameters: without them the driver first asks for the types, which
  //   costs a whole extra round trip.
  // Opening a connection to a far-away database costs several round trips (2 s or more from the
  // other side of the world), so connections stay open: idle ones for 10 minutes, `min` for good.
  const { hostname, port } = new URL(url);
  const supavisor = hostname.endsWith(".pooler.supabase.com");
  const transactionPooler = port === "6543";
  const prepare = process.env.DATABASE_PREPARE ? process.env.DATABASE_PREPARE === "1" : !transactionPooler;
  const client = postgres(url, {
    prepare,
    max_pipeline: supavisor || transactionPooler ? 1 : 100,
    max: transactionPooler ? 15 : 10,
    min: supavisor ? 8 : 2,
    idle_timeout: 600,
    max_lifetime: 60 * 30,
    // A backstop: a query the server never answers fails after 20 s instead of hanging the page.
    query_timeout: 20,
  });
  if (!prepare) return client;
  // Drizzle runs every query through `unsafe()` and asks for a prepared statement only for
  // queries built with `.prepare(name)`, so `prepare: true` above would cover almost nothing.
  // Prepare them all: Drizzle's query texts are stable, with values sent as parameters.
  const unsafe = client.unsafe.bind(client);
  client.unsafe = ((query, parameters, options) => unsafe(query, parameters, { ...options, prepare: true })) as typeof client.unsafe;
  return client;
}

// Re-use one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __muslimbuiltSql?: ReturnType<typeof postgres> };
const client = globalForDb.__muslimbuiltSql ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.__muslimbuiltSql = client;

export const db = drizzle(client, { schema, casing: undefined });
export type DB = typeof db;
export { schema };
