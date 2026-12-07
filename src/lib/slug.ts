import "server-only";
import { eq } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { shortId } from "@/lib/ids";
import { slugify } from "@/lib/utils";

/** A slug derived from `text` that is not yet used in `column`. */
export async function uniqueSlug(table: PgTable, column: AnyPgColumn, text: string, currentId?: string) {
  const base = slugify(text) || shortId(6).toLowerCase();
  for (let i = 0; i < 6; i++) {
    const candidate = i === 0 ? base : `${base}-${shortId(4).toLowerCase()}`;
    const rows = await db
      .select({ id: (table as unknown as { id: AnyPgColumn }).id })
      .from(table)
      .where(eq(column, candidate))
      .limit(1);
    if (!rows.length || (currentId && (rows[0] as { id: string }).id === currentId)) return candidate;
  }
  return `${base}-${shortId(8).toLowerCase()}`;
}
