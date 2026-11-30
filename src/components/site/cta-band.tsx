import { LinkButton } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { whatsappLink } from "@/content/site";

/** Closing call to action: a courtyard photo with a frosted panel. */
export function CtaBand({
  title = "Parlons de votre projet.",
  text = "Décrivez votre besoin en quelques étapes : vous recevez un numéro de suivi et notre équipe revient vers vous.",
  devisHref = "/devis",
}: {
  title?: string;
  text?: string;
  devisHref?: string;
}) {
  const wa = whatsappLink("Bonjour ARCHI-DESIGN, je souhaite parler d’un projet.");
  return (
    <section aria-labelledby="cta-title" className="bg-paper px-3 pb-3 md:px-5 md:pb-5">
      <div className="relative overflow-hidden rounded-[2.25rem] bg-forest-deep">
        <Photo name="courtyard" className="absolute inset-0" sizes="100vw" tag={false} />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-forest-deep/90 via-forest-deep/55 to-forest-deep/10" />
        <div className="container-archi relative py-24 md:py-32">
          <div className="max-w-2xl text-paper">
            <p className="eyebrow text-sun">Votre projet</p>
            <h2 id="cta-title" className="mt-5 text-title">
              {title}
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/85">{text}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={devisHref} variant="accent" size="lg">
                Demander un devis
              </LinkButton>
              {wa ? (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass inline-flex min-h-14 items-center justify-center rounded-full px-7 font-medium text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  Écrire sur WhatsApp
                </a>
              ) : (
                <LinkButton href="/contact" variant="outline-light" size="lg">
                  Nous contacter
                </LinkButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
