import "server-only";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getStaffSession, type StaffSession } from "@/lib/auth/session";
import { can, type Permission } from "@/lib/auth/permissions";
import { repo, RepoError } from "@/lib/repo";

/** Shared by the back-office server actions (not an action module itself). */

export type FormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string[] | undefined> } | null;

export async function guard(permission: Permission): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!can(session.role, permission)) throw new Error("Accès refusé.");
  return session;
}

export function audit(session: StaffSession, action: string, entity: string, entityId: string | null, details: Record<string, unknown> = {}) {
  return repo.audit({ actorId: session.userId, action, entity, entityId, details }).catch((e) => console.error("[audit]", e));
}

export const text = (max: number) => z.string().trim().max(max);
export const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

/** https:// URL, or a file stored by the local dev store. */
export const isImageUrl = (v: string) => /^https:\/\//.test(v) || /^\/api\/media\/[0-9a-f-]{36}$/.test(v) || /^\/images\/[\w./-]+$/.test(v);
export const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isImageUrl(v), "URL https:// attendue.")
  .transform((v) => (v === "" ? null : v));
export const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

export function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}

export function saveError(e: unknown): FormState {
  if (e instanceof RepoError && e.code === "duplicate") return { ok: false, message: "Ce slug est déjà utilisé.", fieldErrors: { slug: ["Déjà utilisé."] } };
  return { ok: false, message: "Enregistrement impossible." };
}

export const idField = z.uuid().optional().or(z.literal(""));

/** Non-empty lines of a textarea. */
export function lines(raw: string) {
  return raw
    .split(String.fromCharCode(10))
    .map((l) => l.trim())
    .filter(Boolean);
}
