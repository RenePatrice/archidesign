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
    <footer className="bg-forest-deep text-paper">
      <div className="container-archi pt-24 md:pt-32">
        <div className="grid gap-12 border-b border-paper/10 pb-16 md:grid-cols-12 md:items-end">
          <p className="font-display text-[clamp(2.4rem,1.4rem+3.6vw,4.75rem)] font-medium leading-[0.98] md:col-span-8">
            <span className="block">L’architecture de vos ambitions.</span>
            <span className="block text-sage">Le design de vos idées.</span>
            <span className="block italic text-sun">La réalisation de vos projets.</span>
          </p>
          <div className="flex flex-col gap-3 sm:flex-row md:col-span-4 md:justify-end">
            <LinkButton href="/devis" variant="accent" size="lg">
              Demander un devis
            </LinkButton>
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 md:grid-cols-12">
          <div className="sm:col-span-2 md:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-paper/65">{site.description}</p>
          </div>

          <nav aria-label="Pôles d’activité" className="md:col-span-3 md:col-start-6">
            <p className="eyebrow text-paper/45">Expertises</p>
            <ul className="mt-5 space-y-3 text-[0.95rem]">
              {poles.map((p) => (
                <li key={p.slug}>
                  <Link href={`/expertises/${p.slug}`} className="text-paper/80 transition-colors hover:text-sun">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Pied de page" className="md:col-span-2">
            <p className="eyebrow text-paper/45">Entreprise</p>
            <ul className="mt-5 space-y-3 text-[0.95rem]">
              {nav.slice(1).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-paper/80 transition-colors hover:text-sun">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="not-italic md:col-span-3">
            <p className="eyebrow text-paper/45">Contact</p>
            <ul className="mt-5 space-y-3 text-[0.95rem] text-paper/80">
              <li className="flex gap-2.5">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-sun" />
                {contact.address}
              </li>
              {contact.phone ? (
                <li className="flex gap-2.5">
                  <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-sun" />
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-sun">
                    {contact.phone}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li className="flex gap-2.5">
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-sun" />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-sun">
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {wa ? (
                <li className="flex gap-2.5">
                  <MessageCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-sun" />
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-sun">
                    WhatsApp
                  </a>
                </li>
              ) : null}
              <li>
                <Link href="/contact" className="underline decoration-paper/30 underline-offset-4 hover:text-sun">
                  Nous écrire
                </Link>
              </li>
            </ul>
            {site.socials.length ? (
              <ul className="mt-6 flex flex-wrap gap-2 text-sm">
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-paper/20 px-3 py-1 text-paper/80 hover:border-sun hover:text-sun">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </address>
        </div>

        <div className="flex flex-col gap-4 border-t border-paper/10 py-8 text-[0.8rem] text-paper/50 md:flex-row md:items-center md:justify-between">
          <p>© {site.legalName}. Tous droits réservés. Certaines photos sont des illustrations.</p>
          <ul className="flex flex-wrap gap-6">
            <li>
              <Link href="/mentions-legales" className="hover:text-paper">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-paper">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link href="/devis/suivi" className="hover:text-paper">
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
      className="fixed bottom-5 right-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-forest text-paper shadow-xl shadow-ink/25 transition-transform hover:scale-105"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
