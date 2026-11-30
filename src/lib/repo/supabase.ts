import "server-only";
import { getPublicClient } from "@/lib/supabase/public";
import { getServerClient } from "@/lib/supabase/server";
import { getServiceClient } from "@/lib/supabase/service";
import {
  RepoError,
  type AttachmentRow,
  type AuditRow,
  type HistoryRow,
  type MessageRow,
  type NewsRow,
  type ProfileRow,
  type ProjectRow,
  type QuoteRow,
  type Repo,
  type TestimonialRow,
} from "./types";

/**
 * Supabase back-end. Public reads: cookie-less anon client (RLS → published
 * rows only). Public writes: service role, server-side only. Back-office:
 * the signed-in user's session, so RLS enforces the role in the database too.
 */

function service() {
  const sb = getServiceClient();
  if (!sb) throw new RepoError("unavailable");
  return sb;
}

function fail(error: { code?: string; message: string } | null, where: string): never | void {
  if (!error) return;
  console.error(`[repo:${where}]`, error.message);
  throw new RepoError(error.code === "23505" ? "duplicate" : "failed", error.message);
}

async function count(table: string, column: string, value: string | boolean) {
  const sb = await getServerClient();
  const { count: n } = await sb.from(table).select("*", { count: "exact", head: true }).eq(column, value);
  return n ?? 0;
}

export const supabaseRepo: Repo = {
  // ------------------------------------------------------------ public
  async publishedProjects() {
    const sb = getPublicClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) console.error("[repo:projects]", error.message);
    return (data ?? []) as ProjectRow[];
  },
  async publishedNews() {
    const sb = getPublicClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from("news_posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false, nullsFirst: false });
    if (error) console.error("[repo:news]", error.message);
    return (data ?? []) as NewsRow[];
  },
  async publishedTestimonials() {
    const sb = getPublicClient();
    if (!sb) return [];
    const { data, error } = await sb.from("testimonials").select("*").eq("published", true).order("sort_order").limit(12);
    if (error) console.error("[repo:testimonials]", error.message);
    return (data ?? []) as TestimonialRow[];
  },
  async insertQuote(input, makeTracking) {
    const sb = service();
    for (let attempt = 0; attempt < 4; attempt++) {
      const { data, error } = await sb
        .from("quote_requests")
        .insert({ ...input, tracking_number: makeTracking() })
        .select("*")
        .single();
      if (!error) return data as QuoteRow;
      if (error.code !== "23505") fail(error, "insertQuote");
    }
    throw new RepoError("failed");
  },
  async createAttachmentUpload(quoteId, path, file) {
    const sb = service();
    const { data, error } = await sb.storage.from("quote-attachments").createSignedUploadUrl(path);
    if (error || !data) {
      console.error("[repo:signedUpload]", error?.message);
      return null;
    }
    const { error: rowError } = await sb.from("quote_attachments").insert({
      quote_id: quoteId,
      path,
      file_name: file.name.slice(0, 200),
      size_bytes: file.size,
      mime_type: file.type,
    });
    if (rowError) {
      console.error("[repo:attachmentRow]", rowError.message);
      return null;
    }
    return { path, token: data.token, name: file.name };
  },
  async insertMessage(input) {
    const { error } = await service()
      .from("contact_messages")
      .insert({ ...input, consent: true });
    fail(error, "insertMessage");
  },
  async quoteByTracking(tn) {
    const { data, error } = await service().from("quote_requests").select("*").eq("tracking_number", tn).maybeSingle();
    fail(error, "quoteByTracking");
    return (data as QuoteRow | null) ?? null;
  },

  // ------------------------------------------------------------ devis
  countQuotes: (status) => count("quote_requests", "status", status),
  countMessages: (status) => count("contact_messages", "status", status),
  countPublished: (table) => count(table, "published", true),
  async listQuotes({ status, q, limit }) {
    const sb = await getServerClient();
    let query = sb.from("quote_requests").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(limit);
    query = status ? query.eq("status", status) : query.neq("status", "archive");
    if (q) {
      const safe = q.replace(/[%_,()*]/g, " ");
      query = query.or(`tracking_number.ilike.%${safe}%,full_name.ilike.%${safe}%,email.ilike.%${safe}%`);
    }
    const { data, error, count: n } = await query;
    fail(error, "listQuotes");
    return { rows: (data ?? []) as QuoteRow[], count: n ?? 0 };
  },
  async getQuote(id) {
    const sb = await getServerClient();
    const { data, error } = await sb.from("quote_requests").select("*").eq("id", id).maybeSingle();
    fail(error, "getQuote");
    return (data as QuoteRow | null) ?? null;
  },
  async listAttachments(quoteId) {
    const sb = await getServerClient();
    const { data, error } = await sb.from("quote_attachments").select("*").eq("quote_id", quoteId).order("created_at");
    fail(error, "listAttachments");
    return (data ?? []) as AttachmentRow[];
  },
  async listHistory(quoteId) {
    const sb = await getServerClient();
    const { data, error } = await sb
      .from("quote_status_history")
      .select("status, created_at")
      .eq("quote_id", quoteId)
      .order("created_at", { ascending: false });
    fail(error, "listHistory");
    return (data ?? []) as HistoryRow[];
  },
  async updateQuote(id, patch, actorId) {
    const sb = await getServerClient();
    const { data: before } = await sb.from("quote_requests").select("status").eq("id", id).single();
    const { error } = await sb.from("quote_requests").update(patch).eq("id", id);
    fail(error, "updateQuote");
    const previous = (before?.status as string | undefined) ?? null;
    if (previous !== patch.status) {
      await sb.from("quote_status_history").insert({ quote_id: id, status: patch.status, changed_by: actorId });
    }
    return { previous };
  },
  async deleteQuote(id) {
    const sb = await getServerClient();
    const { data: files } = await sb.from("quote_attachments").select("path").eq("quote_id", id);
    const { error } = await sb.from("quote_requests").delete().eq("id", id);
    fail(error, "deleteQuote");
    if (files?.length) {
      // storage objects are only deletable with the service role
      await getServiceClient()?.storage.from("quote-attachments").remove(files.map((f) => f.path as string));
    }
  },
  async attachmentUrl(path) {
    const sb = await getServerClient();
    const { data } = await sb.storage.from("quote-attachments").createSignedUrl(path, 300, { download: true });
    return data?.signedUrl ?? null;
  },

  // ------------------------------------------------------------ messages
  async listMessages(status) {
    const sb = await getServerClient();
    let query = sb.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
    query = status ? query.eq("status", status) : query.neq("status", "archive");
    const { data, error } = await query;
    fail(error, "listMessages");
    return (data ?? []) as MessageRow[];
  },
  async updateMessageStatus(id, status) {
    const sb = await getServerClient();
    const { error } = await sb.from("contact_messages").update({ status }).eq("id", id);
    fail(error, "updateMessageStatus");
  },

  // ------------------------------------------------------------ réalisations
  async listProjects() {
    const sb = await getServerClient();
    const { data, error } = await sb.from("projects").select("*").order("sort_order").order("created_at", { ascending: false });
    fail(error, "listProjects");
    return (data ?? []) as ProjectRow[];
  },
  async getProject(id) {
    const sb = await getServerClient();
    const { data, error } = await sb.from("projects").select("*").eq("id", id).maybeSingle();
    fail(error, "getProject");
    return (data as ProjectRow | null) ?? null;
  },
  async saveProject(id, input, actorId) {
    const sb = await getServerClient();
    const { data, error } = id
      ? await sb.from("projects").update(input).eq("id", id).select("id").single()
      : await sb.from("projects").insert({ ...input, created_by: actorId }).select("id").single();
    fail(error, "saveProject");
    return data!.id as string;
  },
  async deleteProject(id) {
    const sb = await getServerClient();
    const { error } = await sb.from("projects").delete().eq("id", id);
    fail(error, "deleteProject");
  },

  // ------------------------------------------------------------ actualités
  async listNews() {
    const sb = await getServerClient();
    const { data, error } = await sb.from("news_posts").select("*").order("created_at", { ascending: false });
    fail(error, "listNews");
    return (data ?? []) as NewsRow[];
  },
  async getNews(id) {
    const sb = await getServerClient();
    const { data, error } = await sb.from("news_posts").select("*").eq("id", id).maybeSingle();
    fail(error, "getNews");
    return (data as NewsRow | null) ?? null;
  },
  async saveNews(id, input, actorId) {
    const sb = await getServerClient();
    const { data, error } = id
      ? await sb.from("news_posts").update(input).eq("id", id).select("id").single()
      : await sb.from("news_posts").insert({ ...input, created_by: actorId }).select("id").single();
    fail(error, "saveNews");
    return data!.id as string;
  },
  async deleteNews(id) {
    const sb = await getServerClient();
    const { error } = await sb.from("news_posts").delete().eq("id", id);
    fail(error, "deleteNews");
  },

  // ------------------------------------------------------------ témoignages
  async listTestimonials() {
    const sb = await getServerClient();
    const { data, error } = await sb.from("testimonials").select("*").order("sort_order").order("created_at", { ascending: false });
    fail(error, "listTestimonials");
    return (data ?? []) as TestimonialRow[];
  },
  async getTestimonial(id) {
    const sb = await getServerClient();
    const { data, error } = await sb.from("testimonials").select("*").eq("id", id).maybeSingle();
    fail(error, "getTestimonial");
    return (data as TestimonialRow | null) ?? null;
  },
  async saveTestimonial(id, input) {
    const sb = await getServerClient();
    const { data, error } = id
      ? await sb.from("testimonials").update(input).eq("id", id).select("id").single()
      : await sb.from("testimonials").insert(input).select("id").single();
    fail(error, "saveTestimonial");
    return data!.id as string;
  },
  async deleteTestimonial(id) {
    const sb = await getServerClient();
    const { error } = await sb.from("testimonials").delete().eq("id", id);
    fail(error, "deleteTestimonial");
  },

  // ------------------------------------------------------------ utilisateurs & audit
  async listProfiles() {
    const sb = await getServerClient();
    const { data, error } = await sb.from("profiles").select("id, full_name, email, role, created_at").order("created_at");
    fail(error, "listProfiles");
    return (data ?? []) as ProfileRow[];
  },
  async updateProfileRole(id, role) {
    const sb = await getServerClient();
    const { error } = await sb.from("profiles").update({ role }).eq("id", id);
    fail(error, "updateProfileRole");
  },
  async audit({ actorId, action, entity, entityId, details }) {
    const sb = await getServerClient();
    const { error } = await sb
      .from("audit_log")
      .insert({ actor_id: actorId, action, entity, entity_id: entityId, details: details ?? {} });
    if (error) console.error("[audit]", error.message);
  },
  async listAudit(limit) {
    const sb = await getServerClient();
    const { data, error } = await sb
      .from("audit_log")
      .select("id, action, entity, entity_id, details, created_at, actor:profiles(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(limit);
    fail(error, "listAudit");
    return (data ?? []).map((row) => {
      const actor = (Array.isArray(row.actor) ? row.actor[0] : row.actor) as { full_name: string | null; email: string | null } | null;
      return {
        id: row.id,
        action: row.action,
        entity: row.entity,
        entity_id: row.entity_id,
        details: row.details,
        created_at: row.created_at,
        actor_name: actor?.full_name ?? actor?.email ?? null,
      } as AuditRow;
    });
  },
};
