import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site, whatsappLink } from "@/content/site";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/forms/contact-form";
import { LinkButton } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contactez ${site.name} : formulaire, coordonnées et demande de devis.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact } = site;
  const wa = whatsappLink("Bonjour ARCHI-DESIGN, je souhaite des informations.");
  const geo = contact.geo;
  const bbox = geo ? `${geo.lng - 0.01},${geo.lat - 0.006},${geo.lng + 0.01},${geo.lat + 0.006}` : null;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Parlons de votre projet."
        intro="Une question, un besoin, un projet ? Écrivez-nous, ou passez directement par la demande de devis pour un traitement plus rapide."
        crumbs={[{ href: "/contact", label: "Contact" }]}
        illustration="plan"
        caption="PL. — Plan"
      >
        <LinkButton href="/devis" size="lg">
          Demander un devis
        </LinkButton>
      </PageHero>

      <section aria-label="Coordonnées et formulaire" className="bg-ivoire pb-24 md:pb-32">
        <div className="container-archi grid-editorial gap-y-14">
          <address className="col-span-4 not-italic md:col-span-4">
            <Eyebrow>Coordonnées</Eyebrow>
            <ul className="mt-8 space-y-6">
              <li className="flex gap-4">
                <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-terracotta" />
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-encre">Adresse</span>
                  <span className="mt-1 block text-lg">{contact.address}</span>
                </span>
              </li>
              {contact.phone ? (
                <li className="flex gap-4">
                  <Phone aria-hidden className="mt-1 size-5 shrink-0 text-terracotta" />
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.16em] text-encre">Téléphone</span>
                    <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="mt-1 block text-lg hover:text-terracotta">
                      {contact.phone}
                    </a>
                  </span>
                </li>
              ) : null}
              {contact.email ? (
                <li className="flex gap-4">
                  <Mail aria-hidden className="mt-1 size-5 shrink-0 text-terracotta" />
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.16em] text-encre">E-mail</span>
                    <a href={`mailto:${contact.email}`} className="mt-1 block break-all text-lg hover:text-terracotta">
                      {contact.email}
                    </a>
                  </span>
                </li>
              ) : null}
              {wa ? (
                <li className="flex gap-4">
                  <MessageCircle aria-hidden className="mt-1 size-5 shrink-0 text-terracotta" />
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.16em] text-encre">WhatsApp</span>
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-1 block text-lg hover:text-terracotta">
                      Écrire sur WhatsApp
                    </a>
                  </span>
                </li>
              ) : null}
              {contact.hours?.length ? (
                <li className="flex gap-4">
                  <Clock aria-hidden className="mt-1 size-5 shrink-0 text-terracotta" />
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.16em] text-encre">Horaires</span>
                    <dl className="mt-1 space-y-1">
                      {contact.hours.map((h) => (
                        <div key={h.days} className="flex gap-3">
                          <dt className="font-semibold">{h.days}</dt>
                          <dd>{h.hours}</dd>
                        </div>
                      ))}
                    </dl>
                  </span>
                </li>
              ) : null}
            </ul>
            <div className="mt-12 space-y-4">
              <div className="bg-ivoire-deep p-6">
                <p className="eyebrow text-terracotta">Un projet précis ?</p>
                <p className="mt-3 text-sm leading-relaxed text-charbon-soft">
                  La demande de devis guidée transmet directement votre besoin, vos plans et vos photos à l’équipe concernée, avec un
                  numéro de suivi.
                </p>
                <Link href="/devis" className="mt-4 inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-semibold hover:text-terracotta">
                  Demander un devis <ArrowUpRight aria-hidden className="size-4" />
                </Link>
              </div>
              <div className="border border-charbon/15 p-6">
                <p className="eyebrow text-encre">Déjà une demande ?</p>
                <p className="mt-3 text-sm leading-relaxed text-charbon-soft">
                  Consultez son avancement avec votre numéro <span className="whitespace-nowrap">AD-AAAA-XXXXXX</span>.
                </p>
                <Link href="/devis/suivi" className="mt-4 inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-semibold hover:text-terracotta">
                  Suivre ma demande <ArrowUpRight aria-hidden className="size-4" />
                </Link>
              </div>
            </div>
            {site.socials.length ? (
              <div className="mt-10">
                <Eyebrow>Réseaux sociaux</Eyebrow>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {site.socials.map((s) => (
                    <li key={s.href}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center border border-charbon/20 px-4 text-sm font-semibold hover:border-charbon">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </address>

          <div className="col-span-4 bg-blanc p-6 md:col-span-7 md:col-start-6 md:p-12">
            <h2 className="text-3xl">Nous écrire</h2>
            <div className="mt-10">
              <ContactForm />
            </div>
          </div>
        </div>

        {geo && bbox ? (
          <div className="container-archi mt-16">
            <iframe
              title={`Localisation de ${site.name}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${geo.lat},${geo.lng}`}
              className="aspect-[16/7] w-full border-0 grayscale"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : null}
      </section>
    </>
  );
}
