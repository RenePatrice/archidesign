"use server";

import { z } from "zod";
import { getPole } from "@/content/poles";
import { site } from "@/content/site";
import { sendMail, staffRecipients } from "@/lib/email";
import { isBot, rateLimit, safeFileName, trackingNumber } from "@/lib/security";
import { getServiceClient } from "@/lib/supabase/service";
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

export type QuoteUpload = { path: string; token: string; name: string };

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

  const sb = getServiceClient();
  if (!sb) return { ok: false, error: UNAVAILABLE };

  let quote: { id: string; tracking_number: string } | null = null;
  for (let attempt = 0; attempt < 4 && !quote; attempt++) {
    const { data, error } = await sb
      .from("quote_requests")
      .insert({
        tracking_number: trackingNumber(),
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
      })
      .select("id, tracking_number")
      .single();
    if (!error) quote = data;
    else if (error.code !== "23505") {
      console.error("[devis] insert:", error.message);
      return { ok: false, error: "Votre demande n’a pas pu être enregistrée. Merci de réessayer." };
    }
  }
  if (!quote) return { ok: false, error: "Votre demande n’a pas pu être enregistrée. Merci de réessayer." };

  // signed, single-use upload URLs: files go straight from the browser to the private bucket
  const uploads: QuoteUpload[] = [];
  for (const [i, file] of v.attachments.entries()) {
    const path = `${quote.id}/${i + 1}-${safeFileName(file.name)}`;
    const { data, error } = await sb.storage.from("quote-attachments").createSignedUploadUrl(path);
    if (error || !data) {
      console.error("[devis] signed url:", error?.message);
      continue;
    }
    const { error: rowError } = await sb.from("quote_attachments").insert({
      quote_id: quote.id,
      path,
      file_name: file.name.slice(0, 200),
      size_bytes: file.size,
      mime_type: file.type,
    });
    if (rowError) console.error("[devis] attachment row:", rowError.message);
    else uploads.push({ path, token: data.token, name: file.name });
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
  const sb = getServiceClient();
  if (!sb) return { ok: false, error: UNAVAILABLE };

  const { error } = await sb.from("contact_messages").insert({
    full_name: v.fullName,
    email: v.email.toLowerCase(),
    phone: v.phone || null,
    subject: v.subject,
    message: v.message,
    consent: true,
  });
  if (error) {
    console.error("[contact] insert:", error.message);
    return { ok: false, error: "Votre message n’a pas pu être envoyé. Merci de réessayer." };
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
  const sb = getServiceClient();
  if (!sb) return { ok: false, error: UNAVAILABLE };

  const NOT_FOUND = "Aucune demande ne correspond à ce numéro et à cette adresse e-mail.";
  const { data, error } = await sb
    .from("quote_requests")
    .select("tracking_number, status, pole, email, created_at, updated_at")
    .eq("tracking_number", parsed.data.trackingNumber)
    .maybeSingle();
  if (error) {
    console.error("[suivi]", error.message);
    return { ok: false, error: "La recherche a échoué. Merci de réessayer." };
  }
  if (!data || (data.email as string).toLowerCase() !== parsed.data.email.toLowerCase()) return { ok: false, error: NOT_FOUND };

  return {
    ok: true,
    data: {
      trackingNumber: data.tracking_number as string,
      status: data.status as string,
      statusLabel: quoteStatusLabel(data.status as string),
      pole: getPole(data.pole as string)?.title ?? (data.pole as string),
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    },
  };
}
