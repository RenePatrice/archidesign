import "server-only";
import { createHash, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { getServiceClient } from "@/lib/supabase/service";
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
 * Returns true when the request is allowed. Uses the `hit_rate_limit` SQL
 * function (shared across instances); falls back to in-memory when Supabase
 * is not configured (local development).
 */
export async function rateLimit(action: string, max: number, windowSeconds: number) {
  const key = `${action}:${await clientKey()}`;
  const sb = getServiceClient();
  if (sb) {
    const { data, error } = await sb.rpc("hit_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
    if (!error) return data === true;
    console.error("[rate-limit]", error.message);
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

/** Honeypot: the hidden field must stay empty. */
export function isBot(formValue: unknown) {
  return typeof formValue === "string" && formValue.trim().length > 0;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

/** Tracking number AD-YYYY-XXXXXX. */
export function trackingNumber() {
  const year = new Date().getFullYear();
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `AD-${year}-${suffix}`;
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
