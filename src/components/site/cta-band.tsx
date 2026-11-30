import { LinkButton } from "@/components/ui/button";
import { whatsappLink } from "@/content/site";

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
    <section aria-labelledby="cta-title" className="bg-terracotta text-ivoire">
      <div className="container-archi grid-editorial items-end gap-y-8 py-20 md:py-24">
        <div className="col-span-4 md:col-span-7">
          <h2 id="cta-title" className="text-title">
            {title}
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivoire/85">{text}</p>
        </div>
        <div className="col-span-4 flex flex-col gap-3 sm:flex-row md:col-span-5 md:justify-end">
          <LinkButton href={devisHref} variant="dark" size="lg">
            Demander un devis
          </LinkButton>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center justify-center border border-ivoire/40 px-8 text-[0.95rem] font-semibold transition-colors hover:bg-ivoire hover:text-terracotta-deep"
            >
              WhatsApp
            </a>
          ) : (
            <LinkButton href="/contact" variant="outline-light" size="lg">
              Nous contacter
            </LinkButton>
          )}
        </div>
      </div>
    </section>
  );
}
