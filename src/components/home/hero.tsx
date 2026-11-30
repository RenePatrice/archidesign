import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { poles } from "@/content/poles";
import { LinkButton } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";

/** Home hero: full-screen photograph under the transparent header, frosted pôle panel. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="relative -mt-20 overflow-hidden bg-forest-deep text-paper">
      <div className="relative flex min-h-[100svh] flex-col">
        <Photo name="hero" priority zoom className="absolute inset-0" sizes="100vw" />
        {/* light falls from the top right, text sits in the shade */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/20" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/60 via-ink/10 to-transparent" />

        <div className="container-archi relative flex flex-1 flex-col justify-end pb-10 pt-36 md:pb-14">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow flex items-center gap-3 text-sun">
                <span aria-hidden className="h-px w-8 bg-sun" />
                Architecture · BTP · Design · Arts graphiques
              </p>
              <h1 id="hero-title" className="mt-6 font-display text-[clamp(3.2rem,1.6rem+6vw,8rem)] font-medium leading-[0.92] tracking-[-0.02em]">
                De l’idée à la réalisation, <em className="font-normal text-sun">nous donnons forme</em> à vos ambitions.
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-paper/85 md:text-xl">{site.description}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <LinkButton href="/devis" variant="accent" size="lg">
                  Demander un devis
                </LinkButton>
                <Link
                  href="/expertises"
                  className="glass group inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-7 font-medium text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  Découvrir nos expertises
                  <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            <nav aria-label="Nos cinq pôles" className="glass hidden rounded-[1.75rem] p-5 lg:col-span-4 lg:block">
              <p className="eyebrow px-2 text-paper/70">Nos cinq pôles</p>
              <ul className="mt-3">
                {poles.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/expertises/${p.slug}`} className="group flex items-center gap-4 rounded-2xl px-2 py-2.5 transition-colors hover:bg-paper/10">
                      <span className="font-display text-xl text-sun">{p.number}</span>
                      <span className="flex-1 text-[0.95rem] font-medium">{p.shortTitle}</span>
                      <ArrowUpRight aria-hidden className="size-4 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-10 flex items-center justify-between gap-6 border-t border-paper/15 pt-6 text-[0.8rem] text-paper/70">
            <ul className="flex flex-wrap gap-2 lg:hidden">
              {poles.map((p) => (
                <li key={p.slug}>
                  <Link href={`/expertises/${p.slug}`} className="glass inline-flex rounded-full px-3 py-1.5 text-paper">
                    {p.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="hidden lg:block">Guinée — Afrique de l’Ouest</p>
            <a href="#entreprise-title" className="hidden items-center gap-2 hover:text-paper md:inline-flex">
              Faire défiler <ArrowDown aria-hidden className="size-4 motion-safe:animate-bounce" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
