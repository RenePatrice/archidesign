import "server-only";
import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { hasDatabase } from "@/lib/db";
import { repo } from "@/lib/repo";
import { COMBINING_MARKS } from "@/lib/utils";

/** Anonymised client fingerprint (never stored in clear). */
export async function clientKey() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.RATE_LIMIT_SALT ?? "archidesign";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

const memory = new Map<string, { start: number; hits: number }>();

/**
 * Returns true when the request is allowed. Counted in the database
 * (`rate_limits`, shared across instances); in-memory only if no database.
 */
export async function rateLimit(action: string, max: number, windowSeconds: number) {
  const key = `${action}:${await clientKey()}`;
  if (hasDatabase) {
    try {
      return await repo.hitRateLimit(key, max, windowSeconds);
    } catch (e) {
      console.error("[rate-limit]", (e as Error).message);
    }
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.start > windowSeconds * 1000) {
    memory.set(key, { start: now, hits: 1 });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= max;
}

/** Signed, expiring tokens for upload/download links (HMAC with APP_SECRET). */
const SECRET = process.env.APP_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "archidesign-dev-secret");

export function signToken(value: string) {
  if (!SECRET) throw new Error("APP_SECRET n’est pas configurée.");
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

export function verifyToken(value: string, signature: string) {
  if (!SECRET) return false;
  const expected = Buffer.from(signToken(value));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Honeypot: the hidden field must stay empty. */
export function isBot(formValue: unknown) {
  return typeof formValue === "string" && formValue.trim().length > 0;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

/** Tracking number AD-YYYY-XXXXXX. */
export function trackingNumber(prefix = "AD") {
  const year = new Date().getFullYear();
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix}-${year}-${suffix}`;
}

export function safeFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "fichier";
  return ext ? `${base}.${ext}` : base;
}
