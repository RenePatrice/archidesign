import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { connection } from "next/server";
import { getDb, hasDatabase, usesEmbeddedDb } from "@/lib/db";
import { can, isStaff, type AppRole, type Permission } from "./permissions";
import { hashPassword } from "./password";

/**
 * Our own session handling: a random 32-byte token in an httpOnly cookie;
 * the database stores only its SHA-256. Expiry is compared with the
 * database clock (`now()`), so rendering never reads the time.
 */

export const SESSION_COOKIE = "ad_session";
const SESSION_DAYS = 7;

export type StaffSession = {
  userId: string;
  email: string;
  fullName: string | null;
  role: AppRole;
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const db = await getDb();
  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  await db.query(
    `INSERT INTO sessions (id, user_id, expires_at, user_agent) VALUES ($1, $2, now() + make_interval(days => $3), $4)`,
    [hashToken(token), userId, SESSION_DAYS, ua],
  );
  await db.query("UPDATE users SET last_login_at = now() WHERE id = $1", [userId]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 3600,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token && hasDatabase) await (await getDb()).query("DELETE FROM sessions WHERE id = $1", [hashToken(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Current staff session or null. Reads cookies: call inside <Suspense>. */
export async function getStaffSession(): Promise<StaffSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !hasDatabase) return null;
  await connection(); // request-time work: the database driver reads the clock internally
  const rows = await (
    await getDb()
  ).query<{ id: string; email: string; full_name: string | null; role: AppRole }>(
    `SELECT u.id, u.email, u.full_name, u.role
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.id = $1 AND s.expires_at > now() AND u.active`,
    [hashToken(token)],
  );
  const u = rows[0];
  if (!u || !isStaff(u.role)) return null;
  return { userId: u.id, email: u.email, fullName: u.full_name, role: u.role };
}

/** Redirects to the login page when signed out; 403 when the role lacks the permission. */
export async function requirePermission(permission: Permission): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!can(session.role, permission)) forbidden();
  return session;
}

/**
 * Development convenience: with the embedded database and no account yet,
 * create the default local super admin (never in production).
 */
export const DEV_ADMIN = { email: "admin@archidesign.local", password: "archidesign" };

export async function ensureDevAdmin() {
  if (!usesEmbeddedDb) return;
  const db = await getDb();
  const [{ n }] = await db.query<{ n: number }>("SELECT count(*)::int AS n FROM users");
  if (n > 0) return;
  await db.query(`INSERT INTO users (email, password_hash, full_name, role) VALUES ($1, $2, $3, 'super_admin')`, [
    DEV_ADMIN.email,
    await hashPassword(DEV_ADMIN.password),
    "Admin local",
  ]);
  console.info(`[auth] compte local créé : ${DEV_ADMIN.email} / ${DEV_ADMIN.password}`);
}
