"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getStaffSession, type StaffSession } from "@/lib/auth/session";
import { appRoles, can, type Permission } from "@/lib/auth/permissions";
import { rateLimit } from "@/lib/security";
import { quoteStatuses, messageStatuses } from "@/lib/status";
import { projectCategories } from "@/content/projects";
import { newsCategories } from "@/content/news";
import { slugify } from "@/lib/utils";

export type FormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string[] | undefined> } | null;

type Sb = Awaited<ReturnType<typeof getServerClient>>;

async function guard(permission: Permission): Promise<{ session: StaffSession; sb: Sb }> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!can(session.role, permission)) throw new Error("Accès refusé.");
  return { session, sb: await getServerClient() };
}

async function audit(sb: Sb, session: StaffSession, action: string, entity: string, entityId: string | null, details: Record<string, unknown> = {}) {
  const { error } = await sb.from("audit_log").insert({ actor_id: session.userId, action, entity, entity_id: entityId, details });
  if (error) console.error("[audit]", error.message);
}

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\//.test(v), "URL https:// attendue.")
  .transform((v) => (v === "" ? null : v));
const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}

// ================================================================== auth
export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { ok: false, message: "Supabase n’est pas configuré (voir README)." };
  if (!(await rateLimit("login", 8, 900))) return { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes." };
  const parsed = z
    .object({ email: z.email("E-mail invalide."), password: z.string().min(6, "Mot de passe requis.").max(200) })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const sb = await getServerClient();
  const { error } = await sb.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: "Identifiants incorrects." };

  const session = await getStaffSession();
  if (!session) {
    await sb.auth.signOut();
    return { ok: false, message: "Ce compte n’a pas accès à l’administration." };
  }
  await audit(sb, session, "login", "auth", session.userId);
  redirect("/admin");
}

export async function signOut() {
  const sb = await getServerClient();
  await sb.auth.signOut();
  redirect("/admin/login");
}

// ================================================================== devis
const quoteUpdateSchema = z.object({
  id: z.uuid(),
  status: z.enum(quoteStatuses.map((s) => s.value) as [string, ...string[]]),
  internalNotes: text(5000),
});

export async function updateQuote(_: FormState, formData: FormData): Promise<FormState> {
  const { session, sb } = await guard("quotes.manage");
  const parsed = quoteUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    internalNotes: formData.get("internalNotes") ?? "",
  });
  if (!parsed.success) return { ok: false, message: "Données invalides.", fieldErrors: fieldErrors(parsed.error) };
  const { id, status, internalNotes } = parsed.data;

  const { data: before } = await sb.from("quote_requests").select("status").eq("id", id).single();
  const { error } = await sb
    .from("quote_requests")
    .update({ status, internal_notes: internalNotes || null })
    .eq("id", id);
  if (error) return { ok: false, message: "Mise à jour impossible." };

  if (before && before.status !== status) {
    await sb.from("quote_status_history").insert({ quote_id: id, status, changed_by: session.userId });
  }
  await audit(sb, session, "quote.update", "quote_requests", id, { from: before?.status, to: status });
  refresh();
  return { ok: true, message: "Demande mise à jour." };
}

export async function deleteQuote(formData: FormData) {
  const { session, sb } = await guard("quotes.delete");
  const id = z.uuid().parse(formData.get("id"));
  const { data: files } = await sb.from("quote_attachments").select("path").eq("quote_id", id);
  const { error } = await sb.from("quote_requests").delete().eq("id", id);
  if (error) throw new Error("Suppression impossible.");
  if (files?.length) {
    // storage objects are only deletable with the service role
    const { getServiceClient } = await import("@/lib/supabase/service");
    await getServiceClient()?.storage.from("quote-attachments").remove(files.map((f) => f.path as string));
  }
  await audit(sb, session, "quote.delete", "quote_requests", id);
  redirect("/admin/devis");
}

/** Short-lived signed URL to download a private attachment. */
export async function attachmentUrl(path: string): Promise<string | null> {
  const { sb } = await guard("quotes.view");
  const { data } = await sb.storage.from("quote-attachments").createSignedUrl(path, 300, { download: true });
  return data?.signedUrl ?? null;
}

// ================================================================== messages
export async function updateMessageStatus(formData: FormData) {
  const { session, sb } = await guard("messages.manage");
  const id = z.uuid().parse(formData.get("id"));
  const status = z.enum(messageStatuses.map((s) => s.value) as [string, ...string[]]).parse(formData.get("status"));
  const { error } = await sb.from("contact_messages").update({ status }).eq("id", id);
  if (error) throw new Error("Mise à jour impossible.");
  await audit(sb, session, "message.status", "contact_messages", id, { status });
  refresh();
}

// ================================================================== réalisations
function parseSteps(raw: string) {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [title, ...rest] = l.split(":");
      return { title: title.trim(), text: rest.join(":").trim() };
    });
}

function parseGallery(raw: string) {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [url, ...alt] = l.split("|");
      return { url: url.trim(), alt: alt.join("|").trim() };
    })
    .filter((g) => /^https:\/\//.test(g.url));
}

const projectSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  title: text(160).min(3, "Titre requis."),
  slug: text(100),
  category: z.enum(projectCategories.map((c) => c.value) as [string, ...string[]]),
  location: optional(160),
  year: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 1990 && v <= 2100), "Année invalide."),
  summary: text(400).min(10, "Résumé requis (10 caractères min.)."),
  description: text(10000),
  steps: text(5000),
  result: optional(2000),
  coverUrl: optionalUrl,
  beforeUrl: optionalUrl,
  afterUrl: optionalUrl,
  gallery: text(10000),
  featured: checkbox,
  published: checkbox,
  sortOrder: z.coerce.number().int().min(-1000).max(1000).default(0),
});

export async function saveProject(_: FormState, formData: FormData): Promise<FormState> {
  const { session, sb } = await guard("content.manage");
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  const row = {
    title: v.title,
    slug: slugify(v.slug || v.title),
    category: v.category,
    location: v.location,
    year: v.year,
    summary: v.summary,
    description: v.description,
    steps: parseSteps(v.steps),
    result: v.result,
    cover_url: v.coverUrl,
    before_url: v.beforeUrl,
    after_url: v.afterUrl,
    gallery: parseGallery(v.gallery),
    featured: v.featured,
    published: v.published,
    sort_order: v.sortOrder,
  };
  const { data, error } = v.id
    ? await sb.from("projects").update(row).eq("id", v.id).select("id").single()
    : await sb.from("projects").insert({ ...row, created_by: session.userId }).select("id").single();
  if (error) {
    return { ok: false, message: error.code === "23505" ? "Ce slug est déjà utilisé." : "Enregistrement impossible." };
  }
  await audit(sb, session, v.id ? "project.update" : "project.create", "projects", data.id, { published: v.published });
  updateTag("projects");
  refresh();
  if (!v.id) redirect(`/admin/realisations/${data.id}?created=1`);
  return { ok: true, message: "Réalisation enregistrée." };
}

export async function deleteProject(formData: FormData) {
  const { session, sb } = await guard("content.manage");
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("projects").delete().eq("id", id);
  if (error) throw new Error("Suppression impossible.");
  await audit(sb, session, "project.delete", "projects", id);
  updateTag("projects");
  redirect("/admin/realisations");
}

// ================================================================== actualités
const newsSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  title: text(200).min(3, "Titre requis."),
  slug: text(100),
  excerpt: text(400).min(10, "Chapeau requis (10 caractères min.)."),
  category: z.enum(newsCategories.map((c) => c.value) as [string, ...string[]]),
  body: text(50000),
  coverUrl: optionalUrl,
  published: checkbox,
});

export async function saveNews(_: FormState, formData: FormData): Promise<FormState> {
  const { session, sb } = await guard("content.manage");
  const parsed = newsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;

  let publishedAt: string | null = null;
  if (v.published) {
    const existing = v.id ? (await sb.from("news_posts").select("published_at").eq("id", v.id).single()).data : null;
    publishedAt = (existing?.published_at as string | null) ?? new Date().toISOString();
  }
  const row = {
    title: v.title,
    slug: slugify(v.slug || v.title),
    excerpt: v.excerpt,
    category: v.category,
    body: v.body,
    cover_url: v.coverUrl,
    published: v.published,
    published_at: publishedAt,
  };
  const { data, error } = v.id
    ? await sb.from("news_posts").update(row).eq("id", v.id).select("id").single()
    : await sb.from("news_posts").insert({ ...row, created_by: session.userId }).select("id").single();
  if (error) return { ok: false, message: error.code === "23505" ? "Ce slug est déjà utilisé." : "Enregistrement impossible." };
  await audit(sb, session, v.id ? "news.update" : "news.create", "news_posts", data.id, { published: v.published });
  updateTag("news");
  refresh();
  if (!v.id) redirect(`/admin/actualites/${data.id}?created=1`);
  return { ok: true, message: "Article enregistré." };
}

export async function deleteNews(formData: FormData) {
  const { session, sb } = await guard("content.manage");
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("news_posts").delete().eq("id", id);
  if (error) throw new Error("Suppression impossible.");
  await audit(sb, session, "news.delete", "news_posts", id);
  updateTag("news");
  redirect("/admin/actualites");
}

// ================================================================== témoignages
const testimonialSchema = z
  .object({
    id: z.uuid().optional().or(z.literal("")),
    authorName: text(120).min(2, "Nom requis."),
    authorRole: optional(160),
    content: text(1200).min(10, "Témoignage requis."),
    consentConfirmed: checkbox,
    published: checkbox,
    sortOrder: z.coerce.number().int().min(-1000).max(1000).default(0),
  })
  .refine((v) => !v.published || v.consentConfirmed, {
    path: ["published"],
    message: "Publication impossible sans accord écrit de l’auteur.",
  });

export async function saveTestimonial(_: FormState, formData: FormData): Promise<FormState> {
  const { session, sb } = await guard("content.manage");
  const parsed = testimonialSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  const row = {
    author_name: v.authorName,
    author_role: v.authorRole,
    content: v.content,
    consent_confirmed: v.consentConfirmed,
    published: v.published,
    sort_order: v.sortOrder,
  };
  const { data, error } = v.id
    ? await sb.from("testimonials").update(row).eq("id", v.id).select("id").single()
    : await sb.from("testimonials").insert(row).select("id").single();
  if (error) return { ok: false, message: "Enregistrement impossible." };
  await audit(sb, session, v.id ? "testimonial.update" : "testimonial.create", "testimonials", data.id, { published: v.published });
  updateTag("testimonials");
  refresh();
  if (!v.id) redirect(`/admin/temoignages/${data.id}?created=1`);
  return { ok: true, message: "Témoignage enregistré." };
}

export async function deleteTestimonial(formData: FormData) {
  const { session, sb } = await guard("content.manage");
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("testimonials").delete().eq("id", id);
  if (error) throw new Error("Suppression impossible.");
  await audit(sb, session, "testimonial.delete", "testimonials", id);
  updateTag("testimonials");
  redirect("/admin/temoignages");
}

// ================================================================== utilisateurs
export async function updateUserRole(formData: FormData) {
  const { session, sb } = await guard("users.manage");
  const id = z.uuid().parse(formData.get("id"));
  const role = z.enum(appRoles).parse(formData.get("role"));
  if (id === session.userId) throw new Error("Vous ne pouvez pas modifier votre propre rôle.");
  const { error } = await sb.from("profiles").update({ role }).eq("id", id);
  if (error) throw new Error("Mise à jour impossible.");
  await audit(sb, session, "user.role", "profiles", id, { role });
  refresh();
}
