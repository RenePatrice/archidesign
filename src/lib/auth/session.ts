import "server-only";
import { forbidden, redirect } from "next/navigation";
import { getServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isLocalMode } from "@/lib/mode";
import { readLocalSession } from "@/lib/local/auth";
import { can, isStaff, type AppRole, type Permission } from "./permissions";

export type StaffSession = {
  userId: string;
  email: string;
  fullName: string | null;
  role: AppRole;
};

/** Current staff session or null. Reads cookies: call inside <Suspense>. */
export async function getStaffSession(): Promise<StaffSession | null> {
  if (isLocalMode) {
    const admin = await readLocalSession();
    return admin ? { userId: admin.id, email: admin.email, fullName: admin.fullName, role: admin.role } : null;
  }
  if (!isSupabaseConfigured) return null;
  const sb = await getServerClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return null;
  const { data: profile } = await sb.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
  const role = (profile?.role ?? null) as AppRole | null;
  if (!isStaff(role)) return null;
  return { userId: user.id, email: user.email ?? "", fullName: (profile?.full_name as string | null) ?? null, role: role! };
}

/** Redirects to the login page when signed out; 403 when the role lacks the permission. */
export async function requirePermission(permission: Permission): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!can(session.role, permission)) forbidden();
  return session;
}
