// `npm run db:up`: run the embedded database in the foreground (e.g. for `next start`).
import { ensureLocalDb } from "./local-db.mjs";
import { runMigrations } from "./migrate.mjs";

const stop = await ensureLocalDb();
await runMigrations();
if (!stop) process.exit(0);
console.log("[db] Press Ctrl+C to stop.");
const shutdown = async () => {
  await stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
setInterval(() => {}, 1 << 30);
