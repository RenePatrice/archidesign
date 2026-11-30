import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { AttachmentRow, MessageRow, NewsRow, ProjectRow, QuoteRow, TestimonialRow } from "@/lib/repo/types";

/**
 * Development-only JSON store in `.local-data/` (gitignored).
 * Single process, writes serialised through a promise chain, atomic rename.
 */

export const LOCAL_DIR = path.join(process.cwd(), ".local-data");
const DB_FILE = path.join(LOCAL_DIR, "db.json");
export const ATTACHMENTS_DIR = path.join(LOCAL_DIR, "attachments");
export const MEDIA_DIR = path.join(LOCAL_DIR, "media");

export type LocalAudit = {
  id: number;
  actor_id: string;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

export type LocalDb = {
  quote_requests: QuoteRow[];
  quote_attachments: AttachmentRow[];
  quote_status_history: { quote_id: string; status: string; changed_by: string; created_at: string }[];
  contact_messages: MessageRow[];
  projects: ProjectRow[];
  news_posts: NewsRow[];
  testimonials: TestimonialRow[];
  audit_log: LocalAudit[];
};

const empty = (): LocalDb => ({
  quote_requests: [],
  quote_attachments: [],
  quote_status_history: [],
  contact_messages: [],
  projects: [],
  news_posts: [],
  testimonials: [],
  audit_log: [],
});

export async function readDb(): Promise<LocalDb> {
  try {
    const raw = JSON.parse(await fs.readFile(DB_FILE, "utf8")) as Partial<LocalDb>;
    return { ...empty(), ...raw };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return empty();
    throw e;
  }
}

let chain: Promise<unknown> = Promise.resolve();

export function mutate<T>(fn: (db: LocalDb) => T | Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    const tmp = `${DB_FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, DB_FILE);
    return result;
  });
  chain = run.catch(() => undefined);
  return run;
}

// ---------------------------------------------------------------- signatures
const SECRET = process.env.LOCAL_SECRET ?? "archidesign-local-dev-secret";

export function sign(value: string) {
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

export function verify(value: string, signature: string) {
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Resolve a relative storage path safely inside a base directory. */
export function safeJoin(base: string, rel: string) {
  const full = path.resolve(base, rel);
  if (!full.startsWith(path.resolve(base) + path.sep)) throw new Error("Chemin invalide.");
  return full;
}
