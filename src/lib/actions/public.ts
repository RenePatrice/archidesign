"use server";

import { z } from "zod";
import { getPole } from "@/content/poles";
import { site } from "@/content/site";
import { sendMail, staffRecipients } from "@/lib/email";
import { hasBackend } from "@/lib/mode";
import { repo, RepoError, type QuoteRow, type UploadTicket } from "@/lib/repo";
import { isBot, rateLimit, safeFileName, signToken, trackingNumber } from "@/lib/security";
import { quoteStatusLabel } from "@/lib/status";
import {
  contactSchema,
  quoteSchema,
  trackingSchema,
  type ActionResult,
  type ContactInput,
  type QuoteInput,
} from "@/lib/validation";

const UNAVAILABLE =
  "Le service de demande en ligne n’est pas encore disponible. Merci de nous contacter directement par téléphone ou e-mail.";
const TOO_MANY = "Trop de tentatives. Merci de réessayer un peu plus tard.";
const INVALID = "Certaines informations sont à corriger.";

export type QuoteUpload = UploadTicket;

// ------------------------------------------------------------------ devis
export async function submitQuote(
  input: QuoteInput,
  honeypot: string,
): Promise<ActionResult<{ trackingNumber: string; uploads: QuoteUpload[] }>> {
  if (isBot(honeypot)) return { ok: true, data: { trackingNumber: trackingNumber(), uploads: [] } };
  if (!(await rateLimit("quote", 5, 3600))) return { ok: false, error: TOO_MANY };

  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: INVALID, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  const v = parsed.data;
  const pole = getPole(v.pole);
  if (!pole) return { ok: false, error: INVALID };
  const service = v.service ? pole.services.find((s) => s.slug === v.service) : undefined;
  if (v.service && !service) return { ok: false, error: INVALID, fieldErrors: { service: ["Prestation inconnue."] } };
  if (!hasBackend) return { ok: false, error: UNAVAILABLE };

  let quote: QuoteRow;
  try {
    quote = await repo.insertQuote(
      {
        pole: pole.slug,
        service: service?.slug ?? null,
        project_type: v.projectType,
        description: v.description,
        location: v.location || null,
        budget: v.budget || null,
        timeline: v.timeline || null,
        full_name: v.fullName,
        email: v.email.toLowerCase(),
        phone: v.phone,
        company: v.company || null,
        preferred_contact: v.preferredContact,
        consent: true,
      },
      trackingNumber,
    );
  } catch (e) {
    return { ok: false, error: e instanceof RepoError && e.code === "unavailable" ? UNAVAILABLE : "Votre demande n’a pas pu être enregistrée. Merci de réessayer." };
  }

  // single-use, signed upload links to our own upload route (files are stored in PostgreSQL)
  const uploads: QuoteUpload[] = [];
  const exp = Math.floor(Date.now() / 1000) + 2 * 3600;
  for (const file of v.attachments) {
    try {
      const attachmentId = await repo.createAttachment(quote.id, { ...file, name: safeFileName(file.name) });
      const sig = signToken(`upload:${attachmentId}:${exp}`);
      uploads.push({ attachmentId, name: file.name, url: `/api/uploads/${attachmentId}?exp=${exp}&sig=${sig}` });
    } catch (e) {
      console.error("[devis] attachment:", (e as Error).message);
    }
  }

  const label = service ? `${pole.title} — ${service.title}` : pole.title;
  await Promise.all([
    staffRecipients().length
      ? sendMail({
          to: staffRecipients(),
          replyTo: v.email,
          subject: `Nouvelle demande de devis ${quote.tracking_number} — ${label}`,
          text: [
            `Numéro : ${quote.tracking_number}`,
            `Pôle / prestation : ${label}`,
            `Type de projet : ${v.projectType}`,
            `Localisation : ${v.location || "—"}`,
            `Budget indicatif : ${v.budget || "—"}`,
            `Délai souhaité : ${v.timeline || "—"}`,
            `Pièces jointes : ${uploads.length}`,
            "",
            `${v.fullName}${v.company ? ` (${v.company})` : ""}`,
            `${v.email} · ${v.phone} · contact préféré : ${v.preferredContact}`,
            "",
            v.description,
            "",
            `Back-office : ${site.url}/admin/devis/${quote.id}`,
          ].join("\n"),
        })
      : null,
    sendMail({
      to: v.email,
      subject: `Votre demande ${quote.tracking_number} — ${site.name}`,
      text: [
        `Bonjour ${v.fullName},`,
        "",
        `Nous avons bien reçu votre demande de devis (${label}).`,
        `Votre numéro de suivi : ${quote.tracking_number}`,
        "",
        `Vous pouvez suivre son avancement sur ${site.url}/devis/suivi avec ce numéro et votre adresse e-mail.`,
        "Notre équipe revient vers vous dans les meilleurs délais.",
        "",
        site.name,
      ].join("\n"),
    }),
  ]);

  return { ok: true, data: { trackingNumber: quote.tracking_number, uploads } };
}

// ------------------------------------------------------------------ contact
export async function submitContact(input: ContactInput, honeypot: string): Promise<ActionResult> {
  if (isBot(honeypot)) return { ok: true, data: null };
  if (!(await rateLimit("contact", 5, 3600))) return { ok: false, error: TOO_MANY };

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: INVALID, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  const v = parsed.data;
  if (!hasBackend) return { ok: false, error: UNAVAILABLE };

  try {
    await repo.insertMessage({
      full_name: v.fullName,
      email: v.email.toLowerCase(),
      phone: v.phone || null,
      subject: v.subject,
      message: v.message,
    });
  } catch (e) {
    return { ok: false, error: e instanceof RepoError && e.code === "unavailable" ? UNAVAILABLE : "Votre message n’a pas pu être envoyé. Merci de réessayer." };
  }

  if (staffRecipients().length) {
    await sendMail({
      to: staffRecipients(),
      replyTo: v.email,
      subject: `Nouveau message : ${v.subject}`,
      text: `${v.fullName} · ${v.email}${v.phone ? ` · ${v.phone}` : ""}\n\n${v.message}\n\nBack-office : ${site.url}/admin/messages`,
    });
  }
  return { ok: true, data: null };
}

// ------------------------------------------------------------------ suivi
export type TrackingResult = {
  trackingNumber: string;
  status: string;
  statusLabel: string;
  pole: string;
  createdAt: string;
  updatedAt: string;
};

export async function lookupQuote(input: { trackingNumber: string; email: string }): Promise<ActionResult<TrackingResult>> {
  if (!(await rateLimit("tracking", 10, 900))) return { ok: false, error: TOO_MANY };
  const parsed = trackingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: INVALID, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  if (!hasBackend) return { ok: false, error: UNAVAILABLE };

  const NOT_FOUND = "Aucune demande ne correspond à ce numéro et à cette adresse e-mail.";
  let q: QuoteRow | null;
  try {
    q = await repo.quoteByTracking(parsed.data.trackingNumber);
  } catch {
    return { ok: false, error: "La recherche a échoué. Merci de réessayer." };
  }
  if (!q || q.email.toLowerCase() !== parsed.data.email.toLowerCase()) return { ok: false, error: NOT_FOUND };

  return {
    ok: true,
    data: {
      trackingNumber: q.tracking_number,
      status: q.status,
      statusLabel: quoteStatusLabel(q.status),
      pole: getPole(q.pole)?.title ?? q.pole,
      createdAt: q.created_at,
      updatedAt: q.updated_at,
    },
  };
}
