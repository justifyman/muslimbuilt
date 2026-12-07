import "server-only";
import { getTableName, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { saves, users, type SaveTarget } from "@/db/schema";

export type UserRef = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export const userRefColumns = {
  id: users.id,
  username: users.username,
  displayName: users.displayName,
  avatarUrl: users.avatarUrl,
};

/**
 * A fully-qualified column reference for correlated subqueries in a select
 * list. Drizzle strips table names from selected expressions when a query has
 * no joins, which would silently re-bind `"id"` to the subquery's own table.
 */
export function ref(column: AnyPgColumn): SQL {
  return sql.raw(`"${getTableName(column.table)}"."${column.name}"`);
}

/** `exists(saved by viewer)` as a boolean column. */
export function savedByViewer(type: SaveTarget, idColumn: AnyPgColumn, viewerId: string | null | undefined): SQL<boolean> {
  if (!viewerId) return sql<boolean>`false`;
  return sql<boolean>`exists(select 1 from ${saves} where ${saves.userId} = ${viewerId} and ${saves.targetType} = ${type} and ${saves.targetId} = ${ref(idColumn)})`;
}

/** Escapes LIKE wildcards in user input. */
export function likePattern(q: string) {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export const PAGE_SIZE = 20;
