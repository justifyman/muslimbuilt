// `npm run dev`: start the embedded database (if LOCAL_PG=1), migrate, then run `next dev`.
import { spawn } from "node:child_process";
import { ensureLocalDb } from "./local-db.mjs";
import { runMigrations } from "./migrate.mjs";

const stop = await ensureLocalDb();
await runMigrations();

const next = spawn("npx", ["next", "dev", ...process.argv.slice(2)], { stdio: "inherit", env: process.env });

let stopping = false;
async function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  next.kill("SIGTERM");
  await stop?.();
  process.exit(code);
}
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
next.on("exit", (code) => shutdown(code ?? 0));
