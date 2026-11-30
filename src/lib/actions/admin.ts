"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hasBackend } from "@/lib/mode";
import { createSession, destroySession, ensureDevAdmin, getStaffSession, type StaffSession } from "@/lib/auth/session";
import { hashPassword, temporaryPassword, verifyPassword } from "@/lib/auth/password";
import { appRoles, can, isStaff, type AppRole, type Permission } from "@/lib/auth/permissions";
import { repo, RepoError } from "@/lib/repo";
import { rateLimit } from "@/lib/security";
import { quoteStatuses, messageStatuses } from "@/lib/status";
import { projectCategories } from "@/content/projects";
import { newsCategories } from "@/content/news";
import { slugify } from "@/lib/utils";

export type FormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string[] | undefined> } | null;

async function guard(permission: Permission): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!can(session.role, permission)) throw new Error("Accès refusé.");
  return session;
}

function audit(session: StaffSession, action: string, entity: string, entityId: string | null, details: Record<string, unknown> = {}) {
  return repo.audit({ actorId: session.userId, action, entity, entityId, details }).catch((e) => console.error("[audit]", e));
}

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

/** https:// URL, or a file stored by the local dev store. */
const isImageUrl = (v: string) => /^https:\/\//.test(v) || /^\/api\/media\/[0-9a-f-]{36}$/.test(v) || /^\/images\/[\w./-]+$/.test(v);
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isImageUrl(v), "URL https:// attendue.")
  .transform((v) => (v === "" ? null : v));
const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}

function saveError(e: unknown): FormState {
  if (e instanceof RepoError && e.code === "duplicate") return { ok: false, message: "Ce slug est déjà utilisé.", fieldErrors: { slug: ["Déjà utilisé."] } };
  return { ok: false, message: "Enregistrement impossible." };
}

// ================================================================== auth
// valid scrypt hash of a random string, used to equalise timing for unknown e-mails
const DUMMY_HASH = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$dW5rbm93bi11c2VyLWR1bW15LWhhc2gtZm9yLXRpbWluZy1lcXVhbGlzYXRpb24tb25seQ";

const credentials = z.object({ email: z.email("E-mail invalide."), password: z.string().min(6, "Mot de passe requis.").max(200) });

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  if (!hasBackend) return { ok: false, message: "Base de données non configurée (DATABASE_URL, voir README)." };
  if (!(await rateLimit("login", 8, 900))) return { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes." };
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  await ensureDevAdmin();
  const user = await repo.userForLogin(parsed.data.email);
  // always run a hash comparison so response time does not reveal whether the account exists
  const ok = await verifyPassword(parsed.data.password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok || !user.active) return { ok: false, message: "Identifiants incorrects." };
  if (!isStaff(user.role as AppRole)) return { ok: false, message: "Ce compte n’a pas accès à l’administration." };

  await createSession(user.id);
  await repo.audit({ actorId: user.id, action: "login", entity: "auth", entityId: user.id });
  redirect("/admin");
}

export async function signOut() {
  await destroySession();
  redirect("/admin/login");
}

// ================================================================== devis
const quoteUpdateSchema = z.object({
  id: z.uuid(),
  status: z.enum(quoteStatuses.map((s) => s.value) as [string, ...string[]]),
  internalNotes: text(5000),
});

export async function updateQuote(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("quotes.manage");
  const parsed = quoteUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    internalNotes: formData.get("internalNotes") ?? "",
  });
  if (!parsed.success) return { ok: false, message: "Données invalides.", fieldErrors: fieldErrors(parsed.error) };
  const { id, status, internalNotes } = parsed.data;
  try {
    const { previous } = await repo.updateQuote(id, { status, internal_notes: internalNotes || null }, session.userId);
    await audit(session, "quote.update", "quote_requests", id, { from: previous, to: status });
  } catch {
    return { ok: false, message: "Mise à jour impossible." };
  }
  refresh();
  return { ok: true, message: "Demande mise à jour." };
}

export async function deleteQuote(formData: FormData) {
  const session = await guard("quotes.delete");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteQuote(id);
  await audit(session, "quote.delete", "quote_requests", id);
  redirect("/admin/devis");
}

// ================================================================== messages
export async function updateMessageStatus(formData: FormData) {
  const session = await guard("messages.manage");
  const id = z.uuid().parse(formData.get("id"));
  const status = z.enum(messageStatuses.map((s) => s.value) as [string, ...string[]]).parse(formData.get("status"));
  await repo.updateMessageStatus(id, status);
  await audit(session, "message.status", "contact_messages", id, { status });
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
    .filter((g) => isImageUrl(g.url));
}

const idField = z.uuid().optional().or(z.literal(""));

const projectSchema = z.object({
  id: idField,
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
  const session = await guard("content.manage");
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  let id: string;
  try {
    id = await repo.saveProject(
      v.id || null,
      {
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
      },
      session.userId,
    );
  } catch (e) {
    return saveError(e);
  }
  await audit(session, v.id ? "project.update" : "project.create", "projects", id, { published: v.published });
  updateTag("projects");
  refresh();
  if (!v.id) redirect(`/admin/realisations/${id}?created=1`);
  return { ok: true, message: "Réalisation enregistrée." };
}

export async function deleteProject(formData: FormData) {
  const session = await guard("content.manage");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteProject(id);
  await audit(session, "project.delete", "projects", id);
  updateTag("projects");
  redirect("/admin/realisations");
}

// ================================================================== actualités
const newsSchema = z.object({
  id: idField,
  title: text(200).min(3, "Titre requis."),
  slug: text(100),
  excerpt: text(400).min(10, "Chapeau requis (10 caractères min.)."),
  category: z.enum(newsCategories.map((c) => c.value) as [string, ...string[]]),
  body: text(50000),
  coverUrl: optionalUrl,
  published: checkbox,
});

export async function saveNews(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("content.manage");
  const parsed = newsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;

  let publishedAt: string | null = null;
  if (v.published) {
    const existing = v.id ? await repo.getNews(v.id) : null;
    publishedAt = existing?.published_at ?? new Date().toISOString();
  }
  let id: string;
  try {
    id = await repo.saveNews(
      v.id || null,
      {
        title: v.title,
        slug: slugify(v.slug || v.title),
        excerpt: v.excerpt,
        category: v.category,
        body: v.body,
        cover_url: v.coverUrl,
        published: v.published,
        published_at: publishedAt,
      },
      session.userId,
    );
  } catch (e) {
    return saveError(e);
  }
  await audit(session, v.id ? "news.update" : "news.create", "news_posts", id, { published: v.published });
  updateTag("news");
  refresh();
  if (!v.id) redirect(`/admin/actualites/${id}?created=1`);
  return { ok: true, message: "Article enregistré." };
}

export async function deleteNews(formData: FormData) {
  const session = await guard("content.manage");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteNews(id);
  await audit(session, "news.delete", "news_posts", id);
  updateTag("news");
  redirect("/admin/actualites");
}

// ================================================================== témoignages
const testimonialSchema = z
  .object({
    id: idField,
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
  const session = await guard("content.manage");
  const parsed = testimonialSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  let id: string;
  try {
    id = await repo.saveTestimonial(v.id || null, {
      author_name: v.authorName,
      author_role: v.authorRole,
      content: v.content,
      consent_confirmed: v.consentConfirmed,
      published: v.published,
      sort_order: v.sortOrder,
    });
  } catch (e) {
    return saveError(e);
  }
  await audit(session, v.id ? "testimonial.update" : "testimonial.create", "testimonials", id, { published: v.published });
  updateTag("testimonials");
  refresh();
  if (!v.id) redirect(`/admin/temoignages/${id}?created=1`);
  return { ok: true, message: "Témoignage enregistré." };
}

export async function deleteTestimonial(formData: FormData) {
  const session = await guard("content.manage");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteTestimonial(id);
  await audit(session, "testimonial.delete", "testimonials", id);
  updateTag("testimonials");
  redirect("/admin/temoignages");
}

// ================================================================== utilisateurs
export type UserFormState = (FormState & { password?: string; email?: string }) | null;

const newUserSchema = z.object({
  email: z.email("E-mail invalide.").max(200),
  fullName: text(120).min(2, "Nom requis."),
  role: z.enum(appRoles),
});

/** Creates an account with a temporary password shown once to the super admin. */
export async function createUser(_: UserFormState, formData: FormData): Promise<UserFormState> {
  const session = await guard("users.manage");
  const parsed = newUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const password = temporaryPassword();
  try {
    const id = await repo.createUser({
      email: parsed.data.email,
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      password_hash: await hashPassword(password),
    });
    await audit(session, "user.create", "users", id, { role: parsed.data.role });
  } catch (e) {
    return { ok: false, message: e instanceof RepoError && e.code === "duplicate" ? "Un compte existe déjà avec cet e-mail." : "Création impossible." };
  }
  refresh();
  return { ok: true, message: "Compte créé.", password, email: parsed.data.email };
}

export async function updateUserRole(formData: FormData) {
  const session = await guard("users.manage");
  const id = z.uuid().parse(formData.get("id"));
  const role = z.enum(appRoles).parse(formData.get("role"));
  if (id === session.userId) throw new Error("Vous ne pouvez pas modifier votre propre rôle.");
  await repo.updateUser(id, { role });
  await audit(session, "user.role", "users", id, { role });
  refresh();
}

export async function setUserActive(formData: FormData) {
  const session = await guard("users.manage");
  const id = z.uuid().parse(formData.get("id"));
  const active = formData.get("active") === "true";
  if (id === session.userId) throw new Error("Vous ne pouvez pas désactiver votre propre compte.");
  await repo.updateUser(id, { active });
  await audit(session, active ? "user.activate" : "user.deactivate", "users", id);
  refresh();
}

/** Resets a password to a new temporary one (signs the user out everywhere). */
export async function resetUserPassword(_: UserFormState, formData: FormData): Promise<UserFormState> {
  const session = await guard("users.manage");
  const id = z.uuid().parse(formData.get("id"));
  const password = temporaryPassword();
  await repo.updateUser(id, { password_hash: await hashPassword(password) });
  await audit(session, "user.password_reset", "users", id);
  return { ok: true, message: "Mot de passe réinitialisé.", password, email: String(formData.get("email") ?? "") };
}

const passwordSchema = z
  .object({ current: z.string().min(1, "Requis."), next: z.string().min(10, "10 caractères minimum.").max(200), confirm: z.string() })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Les mots de passe ne correspondent pas." });

/** The signed-in user changes their own password. */
export async function changeOwnPassword(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("dashboard.view");
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Certains champs sont à corriger.", fieldErrors: fieldErrors(parsed.error) };
  const user = await repo.userForLogin(session.email);
  if (!user || !(await verifyPassword(parsed.data.current, user.password_hash))) {
    return { ok: false, fieldErrors: { current: ["Mot de passe actuel incorrect."] } };
  }
  await repo.updateUser(session.userId, { password_hash: await hashPassword(parsed.data.next) });
  await audit(session, "user.password_change", "users", session.userId);
  // the update signs out every session, including this one: start a fresh one
  await createSession(session.userId);
  return { ok: true, message: "Mot de passe modifié." };
}
