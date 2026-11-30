import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Local development mode: Supabase is not configured and we are not in a
 * production build. Data is stored in `.local-data/` and the back-office uses
 * a local login. Never active in production.
 */
export const isLocalMode = !isSupabaseConfigured && process.env.NODE_ENV !== "production";

/** Some storage back-end is available (Supabase or local). */
export const hasBackend = isSupabaseConfigured || isLocalMode;
