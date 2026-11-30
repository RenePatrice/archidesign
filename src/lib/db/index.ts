import "server-only";
import path from "node:path";
import { migrations } from "./migrations";

/**
 * Database access — our own thin layer over PostgreSQL.
 *
 * - `DATABASE_URL` set → node-postgres pool (any PostgreSQL ≥ 13).
 * - Otherwise, in development only → embedded PGlite (real PostgreSQL in
 *   WebAssembly) persisted in `.local-data/pg`: nothing to install.
 *
 * Migrations run automatically on first use. Queries use $1, $2… parameters
 * (never string interpolation).
 */

export type Row = Record<string, unknown>;

export interface Queryable {
  query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<T[]>;
}

export interface Database extends Queryable {
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
}

export const databaseUrl = process.env.DATABASE_URL ?? "";
export const usesEmbeddedDb = !databaseUrl && process.env.NODE_ENV !== "production";
export const hasDatabase = Boolean(databaseUrl) || usesEmbeddedDb;

/** Both drivers return Date for timestamps: normalise to ISO strings so rows are plain, serialisable data. */
function normalise<T extends Row>(rows: Row[]): T[] {
  for (const row of rows) {
    for (const k in row) {
      const v = row[k];
      if (v instanceof Date) row[k] = v.toISOString();
    }
  }
  return rows as T[];
}

type Cache = { db?: Promise<Database> };
const cache = globalThis as unknown as { __archidesignDb?: Cache };
cache.__archidesignDb ??= {};

async function createPg(): Promise<Database> {
  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString: databaseUrl,
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    ssl: /sslmode=require|neon\.tech|supabase\.co|render\.com/.test(databaseUrl) ? { rejectUnauthorized: false } : undefined,
  });
  return {
    async query<T extends Row>(sql: string, params: unknown[] = []) {
      return normalise<T>((await pool.query(sql, params)).rows);
    },
    async transaction<T>(fn: (tx: Queryable) => Promise<T>) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn({ query: async <R extends Row>(s: string, p: unknown[] = []) => normalise<R>((await client.query(s, p)).rows) });
        await client.query("COMMIT");
        return result;
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    },
  };
}

async function createPglite(): Promise<Database> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdir } = await import("node:fs/promises");
  const dir = path.join(process.cwd(), ".local-data", "pg");
  await mkdir(dir, { recursive: true }); // PGlite does not create parent folders
  const pg = await PGlite.create(dir);
  return {
    async query<T extends Row>(sql: string, params: unknown[] = []) {
      return normalise<T>((await pg.query<Row>(sql, params)).rows);
    },
    async transaction<T>(fn: (tx: Queryable) => Promise<T>) {
      return pg.transaction((tx) => fn({ query: async <R extends Row>(s: string, p: unknown[] = []) => normalise<R>((await tx.query<Row>(s, p)).rows) }));
    },
  };
}

async function migrate(db: Database) {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`);
  await db.transaction(async (tx) => {
    // serialise concurrent boots on a shared PostgreSQL
    if (databaseUrl) await tx.query("SELECT pg_advisory_xact_lock(724012)");
    const done = new Set((await tx.query<{ id: string }>("SELECT id FROM schema_migrations")).map((r) => r.id));
    for (const m of migrations) {
      if (done.has(m.id)) continue;
      for (const statement of splitStatements(m.sql)) await tx.query(statement);
      await tx.query("INSERT INTO schema_migrations (id) VALUES ($1)", [m.id]);
      console.info(`[db] migration applied: ${m.id}`);
    }
  });
}

/** Splits a migration into statements (our migrations contain no function bodies). */
function splitStatements(sql: string) {
  return sql
    .split(/;\s*(?:\n|$)/)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);
}

/** Shared database handle (migrated). Throws when no database is configured. */
export function getDb(): Promise<Database> {
  if (!hasDatabase) return Promise.reject(new Error("DATABASE_URL n’est pas configurée."));
  const c = cache.__archidesignDb!;
  c.db ??= (async () => {
    const db = databaseUrl ? await createPg() : await createPglite();
    await migrate(db);
    return db;
  })().catch((e) => {
    c.db = undefined;
    throw e;
  });
  return c.db;
}

export async function query<T extends Row = Row>(sql: string, params?: unknown[]) {
  return (await getDb()).query<T>(sql, params);
}
