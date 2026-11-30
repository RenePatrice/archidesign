import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { nav, site, whatsappLink } from "@/content/site";
import { poles } from "@/content/poles";
import { LinkButton } from "@/components/ui/button";
import { Logo } from "./logo";

export function Footer() {
  const wa = whatsappLink("Bonjour ARCHI-DESIGN, je souhaite des informations.");
  const { contact } = site;
  return (
    <footer className="blueprint-dark bg-charbon text-ivoire">
      <div className="container-archi pt-20 md:pt-28">
        <div className="grid-editorial gap-y-10 border-b border-ivoire/15 pb-16">
          <p className="col-span-4 font-display text-[clamp(2rem,1.2rem+3vw,3.5rem)] leading-[1.05] md:col-span-8">
            <span className="block">L’architecture de vos ambitions.</span>
            <span className="block text-sable">Le design de vos idées.</span>
            <span className="block text-terracotta-light">La réalisation de vos projets.</span>
          </p>
          <div className="col-span-4 flex items-end md:col-span-3 md:col-start-10 md:justify-end">
            <LinkButton href="/devis" size="lg">
              Demander un devis
            </LinkButton>
          </div>
        </div>

        <div className="grid-editorial gap-y-12 py-16">
          <div className="col-span-4 md:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivoire/70">{site.description}</p>
          </div>

          <nav aria-label="Pôles d’activité" className="col-span-4 md:col-span-3 md:col-start-6">
            <p className="eyebrow text-ivoire/50">Expertises</p>
            <ul className="mt-5 space-y-3 text-sm">
              {poles.map((p) => (
                <li key={p.slug}>
                  <Link href={`/expertises/${p.slug}`} className="text-ivoire/80 transition-colors hover:text-terracotta-light">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Pied de page" className="col-span-2 md:col-span-2">
            <p className="eyebrow text-ivoire/50">Entreprise</p>
            <ul className="mt-5 space-y-3 text-sm">
              {nav.slice(1).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-ivoire/80 transition-colors hover:text-terracotta-light">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="col-span-2 not-italic md:col-span-2">
            <p className="eyebrow text-ivoire/50">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-ivoire/80">
              <li className="flex gap-2">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-terracotta-light" />
                {contact.address}
              </li>
              {contact.phone ? (
                <li className="flex gap-2">
                  <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-terracotta-light" />
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-terracotta-light">
                    {contact.phone}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li className="flex gap-2">
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-terracotta-light" />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-terracotta-light">
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {wa ? (
                <li className="flex gap-2">
                  <MessageCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-terracotta-light" />
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-terracotta-light">
                    WhatsApp
                  </a>
                </li>
              ) : null}
              <li>
                <Link href="/contact" className="underline underline-offset-4 hover:text-terracotta-light">
                  Nous écrire
                </Link>
              </li>
            </ul>
            {site.socials.length ? (
              <ul className="mt-6 flex flex-wrap gap-4 text-sm">
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-ivoire/80 hover:text-terracotta-light">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </address>
        </div>

        <div className="flex flex-col gap-4 border-t border-ivoire/15 py-8 text-xs text-ivoire/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {site.legalName}. Tous droits réservés.
          </p>
          <ul className="flex flex-wrap gap-6">
            <li>
              <Link href="/mentions-legales" className="hover:text-ivoire">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-ivoire">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link href="/devis/suivi" className="hover:text-ivoire">
                Suivre ma demande
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  const wa = whatsappLink("Bonjour ARCHI-DESIGN, je souhaite des informations.");
  if (!wa) return null;
  return (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Discuter sur WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-olive text-ivoire shadow-lg shadow-charbon/20 transition-transform hover:scale-105"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
