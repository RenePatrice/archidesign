import { hasDatabase, usesEmbeddedDb } from "@/lib/db";

/** Development with the embedded PostgreSQL (no DATABASE_URL): default local admin, data in .local-data/. */
export const isLocalMode = usesEmbeddedDb;

/** A database is available (PostgreSQL via DATABASE_URL, or embedded in development). */
export const hasBackend = hasDatabase;
