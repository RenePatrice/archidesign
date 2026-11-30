#!/usr/bin/env node
/**
 * Creates (or resets) a back-office account on the PostgreSQL database.
 *
 *   DATABASE_URL=postgres://… node scripts/create-admin.mjs admin@example.com "Prénom Nom" [role]
 *
 * Prints a temporary password once. Start the application once beforehand so
 * the schema migrations have run. Role defaults to super_admin.
 */
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";
import pg from "pg";

const scrypt = promisify(scryptCb);
const [, , email, fullName = null, role = "super_admin"] = process.argv;
const ROLES = ["super_admin", "admin", "commercial", "formations", "boutique", "editeur"];

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manquante.");
  process.exit(1);
}
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !ROLES.includes(role)) {
  console.error('Usage : node scripts/create-admin.mjs email@domaine.com "Prénom Nom" [' + ROLES.join("|") + "]");
  process.exit(1);
}

// same format as src/lib/auth/password.ts
const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const raw = [...randomBytes(14)].map((b) => alphabet[b % alphabet.length]).join("");
const password = `${raw.slice(0, 7)}-${raw.slice(7)}`;
const salt = randomBytes(16);
const key = await scrypt(password.normalize("NFKC"), salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const hash = `scrypt$16384$8$1$${salt.toString("base64url")}$${key.toString("base64url")}`;

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const exists = await client.query("SELECT to_regclass('public.users') AS t");
  if (!exists.rows[0].t) throw new Error("Table users absente : démarrez l’application une fois pour appliquer les migrations.");
  await client.query(
    `INSERT INTO users (email, full_name, role, password_hash) VALUES (lower($1), $2, $3::app_role, $4)
     ON CONFLICT ((lower(email))) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, active = true, updated_at = now()`,
    [email, fullName, role, hash],
  );
  await client.query("DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE lower(email) = lower($1))", [email]);
  console.log(`\nCompte prêt : ${email} (${role})\nMot de passe temporaire : ${password}\nChangez-le après la première connexion (Mon compte).\n`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
