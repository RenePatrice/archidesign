import { z } from "zod";
import { poles } from "@/content/poles";

/** Shared between React Hook Form (client) and Server Actions (server). */

const poleSlugs = poles.map((p) => p.slug) as [string, ...string[]];

const phone = z
  .string()
  .trim()
  .regex(/^[+0-9 ().-]{6,25}$/, "Numéro de téléphone invalide (ex. +224 6XX XX XX XX).");

const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`).optional().default("");

export const ATTACHMENT_MAX_FILES = 5;
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
export const ATTACHMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/zip",
  "application/x-zip-compressed",
] as const;
export const ATTACHMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.zip";

export const attachmentMetaSchema = z.object({
  name: z.string().min(1).max(200),
  size: z.number().int().positive().max(ATTACHMENT_MAX_BYTES, "Fichier trop volumineux (10 Mo maximum)."),
  type: z.enum(ATTACHMENT_TYPES, { error: "Type de fichier non accepté (PDF, JPG, PNG, WEBP, ZIP)." }),
});

export const projectTypes = [
  "Nouveau projet",
  "Rénovation / transformation",
  "Aménagement / décoration",
  "Commande / fourniture",
  "Formation",
  "Autre",
] as const;

export const timelines = ["Dès que possible", "Dans 1 à 3 mois", "Dans 3 à 6 mois", "Plus tard / à définir"] as const;

export const quoteSchema = z.object({
  pole: z.enum(poleSlugs, { error: "Choisissez un pôle." }),
  service: optionalText(80),
  projectType: z.enum(projectTypes, { error: "Choisissez un type de projet." }),
  description: z
    .string()
    .trim()
    .min(20, "Décrivez votre besoin en quelques phrases (20 caractères minimum).")
    .max(5000, "5000 caractères maximum."),
  location: optionalText(160),
  budget: optionalText(80),
  timeline: z.enum(timelines).or(z.literal("")).optional().default(""),
  fullName: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  email: z.email("Adresse e-mail invalide.").max(200),
  phone,
  company: optionalText(120),
  preferredContact: z.enum(["email", "telephone", "whatsapp"]),
  consent: z.boolean().refine((v) => v, "Votre accord est nécessaire pour traiter la demande."),
  attachments: z.array(attachmentMetaSchema).max(ATTACHMENT_MAX_FILES, `${ATTACHMENT_MAX_FILES} fichiers maximum.`).default([]),
});
export type QuoteInput = z.input<typeof quoteSchema>;

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  email: z.email("Adresse e-mail invalide.").max(200),
  phone: phone.or(z.literal("")).optional().default(""),
  subject: z.string().trim().min(2, "Indiquez un objet.").max(160),
  message: z.string().trim().min(10, "Votre message est trop court.").max(5000),
  consent: z.boolean().refine((v) => v, "Votre accord est nécessaire pour traiter le message."),
});
export type ContactInput = z.input<typeof contactSchema>;

export const trackingSchema = z.object({
  trackingNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^AD-\d{4}-[A-Z0-9]{6}$/, "Format attendu : AD-AAAA-XXXXXX."),
  email: z.email("Adresse e-mail invalide."),
});

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

// ------------------------------------------------------------------ boutique
export const orderSchema = z
  .object({
    items: z
      .array(z.object({ slug: z.string().trim().min(1).max(120), qty: z.number().int().min(1).max(99) }))
      .min(1, "Votre panier est vide.")
      .max(50),
    fullName: z.string().trim().min(2, "Indiquez votre nom.").max(120),
    email: z.email("Adresse e-mail invalide.").max(200),
    phone,
    deliveryMode: z.enum(["retrait", "livraison"]),
    address: optionalText(300),
    city: optionalText(120),
    notes: optionalText(1000),
    paymentMethod: z.enum(["a_la_livraison"]),
  })
  .superRefine((v, ctx) => {
    if (v.deliveryMode === "livraison" && v.address.length < 5) ctx.addIssue({ code: "custom", path: ["address"], message: "Indiquez l’adresse de livraison." });
    if (v.deliveryMode === "livraison" && v.city.length < 2) ctx.addIssue({ code: "custom", path: ["city"], message: "Indiquez la ville ou le quartier." });
  });

export type OrderInput = z.input<typeof orderSchema>;

// ------------------------------------------------------------------ formations
export const enrollmentSchema = z.object({
  trainingSlug: z.string().trim().min(1).max(120),
  sessionId: z.uuid().or(z.literal("")).optional().default(""),
  fullName: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  email: z.email("Adresse e-mail invalide.").max(200),
  phone,
  message: optionalText(1000),
  consent: z.literal(true, "Votre accord est nécessaire pour être recontacté."),
});

export type EnrollmentInput = z.input<typeof enrollmentSchema>;
