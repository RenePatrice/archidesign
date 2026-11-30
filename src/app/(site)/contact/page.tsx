import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Clock, FileText, Mail, MapPin, MessageCircle, Phone, Search, ShoppingBag } from "lucide-react";
import { site, whatsappLink } from "@/content/site";
import { Breadcrumbs } from "@/components/site/page-hero";
import { ContactForm } from "@/components/forms/contact-form";
import { Photo } from "@/components/ui/photo";
import { Eyebrow } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contactez ${site.name} : formulaire, coordonnées et demande de devis.`,
  alternates: { canonical: "/contact" },
};

const faq = [
  {
    q: "Que se passe-t-il après une demande de devis ?",
    a: "Vous recevez immédiatement un numéro de suivi (AD-AAAA-XXXXXX). Notre équipe étudie votre besoin puis revient vers vous ; vous pouvez suivre l’avancement en ligne avec ce numéro et votre e-mail.",
  },
  {
    q: "Puis-je joindre des plans ou des photos ?",
    a: "Oui : la demande de devis accepte jusqu’à 5 fichiers (PDF, JPG, PNG, WEBP ou ZIP, 10 Mo chacun). Ils sont transmis uniquement à l’équipe concernée.",
  },
  {
    q: "Comment suivre une commande de la boutique ?",
    a: "Après votre commande, notre équipe vous appelle pour confirmer la disponibilité et organiser le retrait ou la livraison. Gardez votre numéro CMD-AAAA-XXXXXX pour toute question.",
  },
  {
    q: "Comment m’inscrire à une formation ?",
    a: "Préinscrivez-vous depuis la page de la formation : nous vous recontactons avec les dates, le tarif et les modalités.",
  },
];

function InfoCard({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 rounded-[1.5rem] bg-blanc p-5 shadow-[0_1px_2px_rgb(27_36_32/0.04)]">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-forest/8 text-forest">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">{label}</span>
        <span className="mt-1 block text-[1.05rem]">{children}</span>
      </span>
    </li>
  );
}

export default function ContactPage() {
  const { contact } = site;
  const wa = whatsappLink("Bonjour ARCHI-DESIGN, je souhaite des informations.");
  const geo = contact.geo;
  const bbox = geo ? `${geo.lng - 0.01},${geo.lat - 0.006},${geo.lng + 0.01},${geo.lat + 0.006}` : null;

  const quick = [
    { href: "/devis", icon: FileText, title: "Demander un devis", text: "Le plus rapide pour un projet : 4 étapes, pièces jointes, numéro de suivi.", accent: true },
    ...(wa ? [{ href: wa, icon: MessageCircle, title: "WhatsApp", text: "Une question rapide ? Écrivez-nous directement.", accent: false }] : []),
    { href: "/devis/suivi", icon: Search, title: "Suivre ma demande", text: "Avec votre numéro AD-AAAA-XXXXXX et votre e-mail.", accent: false },
    { href: "/boutique", icon: ShoppingBag, title: "Boutique", text: "Peintures, matériels de chantier et d’impression.", accent: false },
  ];

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-linen">
        <div className="container-archi pb-16 pt-10 md:pb-20 md:pt-12">
          <Breadcrumbs items={[{ href: "/contact", label: "Contact" }]} />
          <div className="mt-10 grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Eyebrow>Contact</Eyebrow>
              <h1 className="mt-6 text-display">
                Parlons de <em className="font-normal italic text-forest">votre projet.</em>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft">Une question, un besoin, une idée ? Choisissez le chemin le plus simple pour vous.</p>
            </div>
            <Photo name="courtyard" priority className="hidden aspect-[4/3] rounded-[2rem] lg:col-span-5 lg:block" sizes="40vw" />
          </div>
          <ul className={`mt-12 grid gap-3 sm:grid-cols-2 ${quick.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {quick.map(({ href, icon: Icon, title, text, accent }) => {
              const external = href.startsWith("http");
              const cls = `group flex h-full flex-col rounded-[1.5rem] p-6 transition-transform duration-300 hover:-translate-y-1 ${accent ? "bg-forest text-paper" : "bg-paper"}`;
              const body = (
                <>
                  <span className="flex items-center justify-between">
                    <span className={`flex size-11 items-center justify-center rounded-full ${accent ? "bg-sun text-ink" : "bg-forest/8 text-forest"}`}>
                      <Icon className="size-5" />
                    </span>
                    <ArrowUpRight className="size-5 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-6 block font-display text-2xl">{title}</span>
                  <span className={`mt-1 block text-sm leading-relaxed ${accent ? "text-paper/75" : "text-ink-soft"}`}>{text}</span>
                </>
              );
              return (
                <li key={title}>
                  {external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                      {body}
                    </a>
                  ) : (
                    <Link href={href} className={cls}>
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- form + details */}
      <section aria-label="Coordonnées et formulaire" className="bg-paper py-20 md:py-24">
        <div className="container-archi grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Coordonnées</Eyebrow>
            <h2 className="mt-4 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">Où nous trouver</h2>
            <address className="not-italic">
              <ul className="mt-8 grid gap-3">
                <InfoCard icon={<MapPin className="size-5" />} label="Adresse">
                  {contact.address}
                </InfoCard>
                {contact.phone ? (
                  <InfoCard icon={<Phone className="size-5" />} label="Téléphone">
                    <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-forest">
                      {contact.phone}
                    </a>
                  </InfoCard>
                ) : null}
                {contact.email ? (
                  <InfoCard icon={<Mail className="size-5" />} label="E-mail">
                    <a href={`mailto:${contact.email}`} className="break-all hover:text-forest">
                      {contact.email}
                    </a>
                  </InfoCard>
                ) : null}
                {contact.hours?.length ? (
                  <InfoCard icon={<Clock className="size-5" />} label="Horaires">
                    <dl className="space-y-1 text-[0.95rem]">
                      {contact.hours.map((h) => (
                        <div key={h.days} className="flex gap-3">
                          <dt className="font-semibold">{h.days}</dt>
                          <dd>{h.hours}</dd>
                        </div>
                      ))}
                    </dl>
                  </InfoCard>
                ) : null}
              </ul>
            </address>
            {site.socials.length ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-ink/15 px-4 text-sm font-medium hover:border-ink">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-12">
              <p className="eyebrow text-ink-soft">Questions fréquentes</p>
              <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
                {faq.map((f) => (
                  <li key={f.q}>
                    <details className="group/f">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <ChevronDown className="size-4 shrink-0 text-ink-soft transition-transform group-open/f:rotate-180" />
                      </summary>
                      <p className="pb-5 text-[0.95rem] leading-relaxed text-ink-soft">{f.a}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="card-soft p-6 md:p-10 lg:sticky lg:top-28">
              <h2 className="text-3xl">Nous écrire</h2>
              <p className="mt-2 text-ink-soft">Nous vous répondons dans les meilleurs délais.</p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>

        {geo && bbox ? (
          <div className="container-archi mt-16">
            <iframe
              title={`Localisation de ${site.name}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${geo.lat},${geo.lng}`}
              className="aspect-[16/7] w-full rounded-[2rem] border-0"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : null}
      </section>
    </>
  );
}
