"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { demoProducts } from "@/content/products";
import { site } from "@/content/site";
import { formatGnf, PAYMENT_METHODS } from "@/content/shop";
import { trainings as staticTrainings } from "@/content/trainings";
import { demoOrdersAllowed } from "@/lib/data/public";
import { sendMail, staffRecipients } from "@/lib/email";
import { hasBackend } from "@/lib/mode";
import { repo, type NewOrder } from "@/lib/repo";
import { isBot, rateLimit, trackingNumber } from "@/lib/security";
import { enrollmentSchema, orderSchema, type ActionResult, type EnrollmentInput, type OrderInput } from "@/lib/validation";

const TOO_MANY = "Trop de tentatives. Merci de réessayer un peu plus tard.";
const INVALID = "Certaines informations sont à corriger.";
const UNAVAILABLE = "La commande en ligne n’est pas encore disponible. Merci de nous contacter directement.";

export type OrderReceipt = {
  orderNumber: string;
  totalGnf: number;
  deliveryMode: "retrait" | "livraison";
  items: { title: string; qty: number; unitPrice: number }[];
  demo: boolean;
};

/**
 * Places an order. Prices always come from the server (database or demo
 * catalogue), never from the browser. Demo products are refused outside
 * local mode so nobody can order a fictitious product.
 */
export async function placeOrder(input: OrderInput, honeypot: string): Promise<ActionResult<OrderReceipt>> {
  if (isBot(honeypot)) return { ok: false, error: INVALID };
  if (!(await rateLimit("order", 6, 3600))) return { ok: false, error: TOO_MANY };
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: INVALID, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  if (!hasBackend) return { ok: false, error: UNAVAILABLE };
  const v = parsed.data;

  // merge duplicate lines, then price every line on the server
  const qty = new Map<string, number>();
  for (const it of v.items) qty.set(it.slug, Math.min((qty.get(it.slug) ?? 0) + it.qty, 99));
  const slugs = [...qty.keys()];
  const real = await repo.productsBySlugs(slugs).catch(() => []);
  const catalogueLive = real.length > 0 || (await repo.publishedProducts().catch(() => [])).length > 0;
  const items: NewOrder["items"] = [];
  let demo = false;
  for (const slug of slugs) {
    const row = real.find((p) => p.slug === slug);
    const d = row ? undefined : demoProducts.find((p) => p.slug === slug);
    // a published catalogue replaces the demo one entirely
    if (d && catalogueLive) return { ok: false, error: `« ${d.title} » n’est plus disponible. Retirez-le de votre panier.` };
    const title = row?.title ?? d?.title;
    const price = row ? row.price_gnf : d?.priceGnf;
    if (!title) return { ok: false, error: "Un article de votre panier n’est plus disponible. Retirez-le puis réessayez." };
    if (price == null) return { ok: false, error: `« ${title} » est sur devis : retirez-le du panier et demandez-nous un prix.` };
    if (d) demo = true;
    items.push({ product_id: row?.id ?? null, slug, title, unit_price: price, quantity: qty.get(slug)! });
  }
  if (demo && !demoOrdersAllowed) {
    return { ok: false, error: "Le catalogue affiché est une démonstration : la commande en ligne ouvrira prochainement." };
  }

  let order;
  try {
    order = await repo.createOrder(
      {
        full_name: v.fullName,
        email: v.email.toLowerCase(),
        phone: v.phone,
        delivery_mode: v.deliveryMode,
        address: v.deliveryMode === "livraison" ? v.address : null,
        city: v.deliveryMode === "livraison" ? v.city : null,
        notes: v.notes || null,
        payment_method: v.paymentMethod,
        is_demo: demo,
        items,
      },
      () => trackingNumber("CMD"),
    );
  } catch {
    return { ok: false, error: "Votre commande n’a pas pu être enregistrée. Merci de réessayer." };
  }
  updateTag("products");

  const lines = items.map((i) => `- ${i.quantity} × ${i.title} — ${formatGnf(i.unit_price * i.quantity)}`);
  await Promise.all([
    staffRecipients().length
      ? sendMail({
          to: staffRecipients(),
          replyTo: v.email,
          subject: `Nouvelle commande ${order.order_number}${demo ? " (démo)" : ""}`,
          text: [`${v.fullName} · ${v.email} · ${v.phone}`, `Mode : ${v.deliveryMode}`, "", ...lines, "", `Total : ${formatGnf(order.total_gnf)}`, "", `Back-office : ${site.url}/admin/commandes/${order.id}`].join("\n"),
        })
      : null,
    sendMail({
      to: v.email,
      subject: `Votre commande ${order.order_number} — ${site.name}`,
      text: [
        `Bonjour ${v.fullName},`,
        "",
        `Nous avons bien reçu votre commande ${order.order_number}.`,
        ...lines,
        `Total : ${formatGnf(order.total_gnf)}`,
        `Paiement : ${PAYMENT_METHODS[v.paymentMethod]}`,
        "",
        "Notre équipe vous contacte pour confirmer la disponibilité et organiser le retrait ou la livraison.",
        "",
        site.name,
      ].join("\n"),
    }),
  ]);

  return {
    ok: true,
    data: {
      orderNumber: order.order_number,
      totalGnf: order.total_gnf,
      deliveryMode: v.deliveryMode,
      items: items.map((i) => ({ title: i.title, qty: i.quantity, unitPrice: i.unit_price })),
      demo,
    },
  };
}

/** Pre-registration to a training (or to be told about the next session). */
export async function preEnroll(input: EnrollmentInput, honeypot: string): Promise<ActionResult> {
  if (isBot(honeypot)) return { ok: true, data: null };
  if (!(await rateLimit("enroll", 5, 3600))) return { ok: false, error: TOO_MANY };
  const parsed = enrollmentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: INVALID, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  if (!hasBackend) return { ok: false, error: UNAVAILABLE };
  const v = parsed.data;

  const published = await repo.publishedTrainings().catch(() => []);
  const training = published.find((t) => t.slug === v.trainingSlug);
  const title = training?.title ?? (published.length ? undefined : staticTrainings.find((t) => t.slug === v.trainingSlug)?.title);
  if (!title) return { ok: false, error: "Cette formation n’est plus proposée." };
  let sessionId: string | null = null;
  if (v.sessionId && training) {
    const sessions = await repo.listSessions(training.id).catch(() => []);
    if (sessions.some((s) => s.id === v.sessionId)) sessionId = v.sessionId;
  }

  try {
    await repo.createEnrollment({
      training_id: training?.id ?? null,
      training_slug: v.trainingSlug,
      session_id: sessionId,
      full_name: v.fullName,
      email: v.email.toLowerCase(),
      phone: v.phone,
      message: v.message || null,
    });
  } catch {
    return { ok: false, error: "Votre préinscription n’a pas pu être enregistrée. Merci de réessayer." };
  }
  updateTag("sessions");

  await Promise.all([
    staffRecipients().length
      ? sendMail({
          to: staffRecipients(),
          replyTo: v.email,
          subject: `Préinscription — ${title}`,
          text: `${v.fullName} · ${v.email} · ${v.phone}\n\n${v.message || ""}\n\nBack-office : ${site.url}/admin/inscriptions`,
        })
      : null,
    sendMail({
      to: v.email,
      subject: `Votre préinscription — ${title}`,
      text: [`Bonjour ${v.fullName},`, "", `Nous avons bien reçu votre préinscription à la formation « ${title} ».`, "Nous vous recontactons pour vous présenter les dates, le tarif et les modalités.", "", site.name].join("\n"),
    }),
  ]);
  return { ok: true, data: null };
}
