import "server-only";
import { sqlRepo } from "./sql";
import { commerceRepo } from "./sql-commerce";
import type { Repo } from "./types";

/** Storage: our own SQL layer (PostgreSQL in production, embedded PGlite in development). */
export const repo: Repo = { ...sqlRepo, ...commerceRepo };

export * from "./types";
