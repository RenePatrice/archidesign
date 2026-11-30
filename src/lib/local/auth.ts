import "server-only";
import { cookies } from "next/headers";
import { appRoles, type AppRole } from "@/lib/auth/permissions";
import { sign, verify } from "./store";

/**
 * Local back-office login (development only). Credentials come from
 * .env.local, with defaults so the admin works out of the box.
 */

export const LOCAL_SESSION_COOKIE = "ad_local_session";
export const LOCAL_ADMIN_ID = "00000000-0000-4000-8000-000000000001";

export function localAdmin() {
  const role = (process.env.LOCAL_ADMIN_ROLE ?? "super_admin") as AppRole;
  return {
    id: LOCAL_ADMIN_ID,
    email: process.env.LOCAL_ADMIN_EMAIL ?? "admin@archidesign.local",
    password: process.env.LOCAL_ADMIN_PASSWORD ?? "archidesign",
    fullName: process.env.LOCAL_ADMIN_NAME ?? "Admin local",
    role: appRoles.includes(role) ? role : "super_admin",
  };
}

const MAX_AGE = 60 * 60 * 12; // 12 h

export async function createLocalSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const value = `${LOCAL_ADMIN_ID}.${exp}`;
  (await cookies()).set(LOCAL_SESSION_COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearLocalSession() {
  (await cookies()).delete(LOCAL_SESSION_COOKIE);
}

/** Returns the local admin when the session cookie is valid. */
export async function readLocalSession() {
  const raw = (await cookies()).get(LOCAL_SESSION_COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  // expiry is enforced by the cookie maxAge and checked in proxy.ts (rendering must not read the clock)
  if (!verify(`${id}.${exp}`, sig) || id !== LOCAL_ADMIN_ID) return null;
  return localAdmin();
}
