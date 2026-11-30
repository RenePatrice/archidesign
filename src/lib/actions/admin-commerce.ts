"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { repo } from "@/lib/repo";
import { shopCategories, ORDER_STATUS } from "@/content/shop";
import { ENROLLMENT_STATUS, SESSION_STATUS } from "@/content/trainings";
import { slugify } from "@/lib/utils";
import { audit, checkbox, fieldErrors, guard, idField, isImageUrl, lines, optional, optionalUrl, saveError, text, type FormState } from "./admin-helpers";

const INVALID = "Certains champs sont à corriger.";
const keys = <T extends Record<string, unknown>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const money = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s .]/g, ""))
  .transform((v) => (v === "" ? null : Number(v)))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 1e12), "Montant invalide (GNF, sans décimales).");
const int = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

// ================================================================== produits
const productSchema = z.object({
  id: idField,
  title: text(160).min(2, "Nom requis."),
  slug: text(100),
  category: z.enum(shopCategories.map((c) => c.slug) as [string, ...string[]]),
  description: text(5000),
  price: money,
  unit: optional(60),
  stock: int(0, 1_000_000),
  stockAlert: int(0, 1_000_000),
  image: optionalUrl,
  gallery: text(5000),
  featured: checkbox,
  published: checkbox,
  sortOrder: int(-1000, 1000).default(0),
});

export async function saveProduct(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("shop.manage");
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: INVALID, fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  const images = [...new Set([v.image, ...lines(v.gallery)].filter((u): u is string => !!u && isImageUrl(u)))].slice(0, 8);
  let id: string;
  try {
    id = await repo.saveProduct(v.id || null, {
      slug: slugify(v.slug || v.title),
      title: v.title,
      category_slug: v.category,
      description: v.description,
      price_gnf: v.price,
      stock: v.stock,
      stock_alert: v.stockAlert,
      unit: v.unit,
      images,
      featured: v.featured,
      published: v.published,
      sort_order: v.sortOrder,
    });
  } catch (e) {
    return saveError(e);
  }
  await audit(session, v.id ? "product.update" : "product.create", "products", id, { published: v.published, stock: v.stock });
  updateTag("products");
  refresh();
  if (!v.id) redirect(`/admin/produits/${id}?created=1`);
  return { ok: true, message: "Produit enregistré." };
}

export async function deleteProduct(formData: FormData) {
  const session = await guard("shop.manage");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteProduct(id);
  await audit(session, "product.delete", "products", id);
  updateTag("products");
  redirect("/admin/produits");
}

// ================================================================== commandes
const orderStatusSchema = z.object({ id: z.uuid(), status: z.enum(keys(ORDER_STATUS)) });

export async function updateOrderStatus(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("shop.manage");
  const parsed = orderStatusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: INVALID };
  try {
    await repo.updateOrderStatus(parsed.data.id, parsed.data.status);
  } catch {
    return { ok: false, message: "Mise à jour impossible." };
  }
  await audit(session, "order.status", "orders", parsed.data.id, { status: parsed.data.status });
  updateTag("products");
  refresh();
  return { ok: true, message: `Statut : ${ORDER_STATUS[parsed.data.status]}.` };
}

// ================================================================== formations
const trainingSchema = z.object({
  id: idField,
  title: text(160).min(3, "Titre requis."),
  slug: text(100),
  theme: optional(60),
  summary: text(300).min(10, "Accroche requise (10 caractères min.)."),
  description: text(8000),
  program: text(8000),
  outcomes: text(4000),
  requirements: text(3000),
  audience: optional(600),
  level: optional(80),
  format: optional(80),
  duration: optional(80),
  price: money,
  admission: optional(300),
  image: optionalUrl,
  published: checkbox,
  sortOrder: int(-1000, 1000).default(0),
});

function parseProgram(raw: string) {
  return lines(raw).map((l) => {
    const [title, ...rest] = l.split(":");
    const description = rest.join(":").trim();
    return description ? { title: title.trim(), description } : { title: title.trim() };
  });
}

export async function saveTraining(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("trainings.manage");
  const parsed = trainingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: INVALID, fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  const program = parseProgram(v.program);
  if (!program.length) return { ok: false, message: INVALID, fieldErrors: { program: ["Ajoutez au moins un module."] } };
  let id: string;
  try {
    id = await repo.saveTraining(v.id || null, {
      slug: slugify(v.slug || v.title),
      title: v.title,
      theme: v.theme,
      summary: v.summary,
      description: v.description,
      program,
      outcomes: lines(v.outcomes),
      requirements: lines(v.requirements),
      audience: v.audience,
      level: v.level,
      format: v.format,
      duration: v.duration,
      price_gnf: v.price,
      admission: v.admission,
      image_url: v.image,
      published: v.published,
      sort_order: v.sortOrder,
    });
  } catch (e) {
    return saveError(e);
  }
  await audit(session, v.id ? "training.update" : "training.create", "trainings", id, { published: v.published });
  updateTag("trainings");
  updateTag("sessions");
  refresh();
  if (!v.id) redirect(`/admin/formations/${id}?created=1`);
  return { ok: true, message: "Formation enregistrée." };
}

export async function deleteTraining(formData: FormData) {
  const session = await guard("trainings.manage");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteTraining(id);
  await audit(session, "training.delete", "trainings", id);
  updateTag("trainings");
  updateTag("sessions");
  redirect("/admin/formations");
}

// ================================================================== sessions
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date requise.");
const sessionSchema = z
  .object({
    id: idField,
    trainingId: z.uuid("Choisissez une formation."),
    startsOn: day,
    endsOn: day.or(z.literal("")).transform((v) => v || null),
    seats: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : Number(v)))
      .refine((v) => v === null || (Number.isInteger(v) && v > 0 && v <= 10000), "Nombre de places invalide."),
    location: optional(160),
    schedule: optional(160),
    status: z.enum(keys(SESSION_STATUS)),
    back: z.string().optional(),
  })
  .refine((v) => !v.endsOn || v.endsOn >= v.startsOn, { path: ["endsOn"], message: "La fin doit suivre le début." });

export async function saveSession(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("trainings.manage");
  const parsed = sessionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: INVALID, fieldErrors: fieldErrors(parsed.error) };
  const v = parsed.data;
  let id: string;
  try {
    id = await repo.saveSession(v.id || null, {
      training_id: v.trainingId,
      starts_on: v.startsOn,
      ends_on: v.endsOn,
      seats: v.seats,
      location: v.location,
      schedule: v.schedule,
      status: v.status,
    });
  } catch {
    return { ok: false, message: "Enregistrement impossible." };
  }
  await audit(session, v.id ? "session.update" : "session.create", "training_sessions", id, { starts_on: v.startsOn });
  updateTag("sessions");
  refresh();
  return { ok: true, message: v.id ? "Session enregistrée." : "Session ajoutée." };
}

export async function deleteSession(formData: FormData) {
  const session = await guard("trainings.manage");
  const id = z.uuid().parse(formData.get("id"));
  await repo.deleteSession(id);
  await audit(session, "session.delete", "training_sessions", id);
  updateTag("sessions");
  const back = String(formData.get("back") ?? "");
  redirect(back.startsWith("/admin/") ? back : "/admin/sessions");
}

// ================================================================== inscriptions
const enrollmentStatusSchema = z.object({ id: z.uuid(), status: z.enum(keys(ENROLLMENT_STATUS)) });

export async function updateEnrollmentStatus(_: FormState, formData: FormData): Promise<FormState> {
  const session = await guard("trainings.manage");
  const parsed = enrollmentStatusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: INVALID };
  await repo.updateEnrollmentStatus(parsed.data.id, parsed.data.status);
  await audit(session, "enrollment.status", "enrollments", parsed.data.id, { status: parsed.data.status });
  updateTag("sessions");
  refresh();
  return { ok: true, message: `Statut : ${ENROLLMENT_STATUS[parsed.data.status]}.` };
}
