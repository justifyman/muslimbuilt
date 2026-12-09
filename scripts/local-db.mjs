// Starts the embedded PostgreSQL server used for local development.
// Only used when LOCAL_PG=1 (see .env.example); production points DATABASE_URL
// at Supabase (or any Postgres) instead.
import { existsSync, mkdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";

const DATA_DIR = path.resolve(process.cwd(), ".data/postgres");

function parseUrl() {
  const url = new URL(process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:54329/muslimbuilt");
  return {
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username || "postgres"),
    password: decodeURIComponent(url.password || "postgres"),
    database: url.pathname.replace(/^\//, "") || "postgres",
    host: url.hostname,
  };
}

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

/**
 * Ensures a local Postgres is reachable. Returns a `stop` function if this call
 * started the server (so the caller owns its lifetime), or null if it was
 * already running or LOCAL_PG is off.
 */
export async function ensureLocalDb({ quiet = false } = {}) {
  if (process.env.LOCAL_PG !== "1") return null;
  const { port, user, password, database, host } = parseUrl();
  if (!["localhost", "127.0.0.1"].includes(host)) return null;

  if (await isPortOpen(port)) {
    if (!quiet) console.log(`[db] Using Postgres already running on :${port}`);
    return null;
  }

  const { default: EmbeddedPostgres } = await import("embedded-postgres");
  const fresh = !existsSync(path.join(DATA_DIR, "PG_VERSION"));
  mkdirSync(path.dirname(DATA_DIR), { recursive: true });

  const pg = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user,
    password,
    port,
    persistent: true,
    onLog: () => {},
    onError: (e) => {
      const msg = String(e ?? "").trim();
      if (msg && !quiet) console.error("[db]", msg);
    },
  });

  if (fresh) {
    console.log("[db] Initialising embedded Postgres in .data/postgres …");
    await pg.initialise();
  }
  await pg.start();
  try {
    await pg.createDatabase(database);
    console.log(`[db] Created database "${database}"`);
  } catch {
    // Already exists.
  }
  if (!quiet) console.log(`[db] Embedded Postgres listening on :${port}`);
  return () => pg.stop();
}
