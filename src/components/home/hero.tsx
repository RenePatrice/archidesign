import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { poles } from "@/content/poles";
import { LinkButton } from "@/components/ui/button";
import { HeroDrawing } from "./hero-drawing";
import { Parallax } from "./parallax";

/** Immersive home hero: dark blueprint field, large isometric drawing, pôle index. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-charbon text-ivoire">
      <Parallax className="relative flex min-h-[calc(100svh-5rem)] flex-col">
        {/* blueprint field + soft light behind the drawing */}
        <div aria-hidden className="hero-parallax-soft blueprint-dark absolute -inset-8" />
        <div
          aria-hidden
          className="absolute -right-40 top-10 hidden size-[46rem] rounded-full bg-[radial-gradient(closest-side,rgb(168_95_66/0.16),transparent)] md:block"
        />

        <div className="container-archi relative grid flex-1 items-center gap-y-6 pb-10 pt-12 md:grid-cols-12 md:gap-x-6 md:py-10">
          <div className="relative z-10 md:col-span-6 lg:col-span-6">
            <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-sable">
              <span aria-hidden className="h-px w-8 bg-terracotta" />
              Guinée — Afrique de l’Ouest
            </p>
            <h1 id="hero-title" className="mt-6 font-display text-[clamp(2.9rem,1.2rem+4.4vw,6.25rem)] leading-[0.95] tracking-[-0.015em]">
              De l’idée à la réalisation, <em className="text-terracotta-light">nous donnons forme</em> à vos ambitions.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivoire/75">{site.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/devis" size="lg">
                Demander un devis
              </LinkButton>
              <LinkButton href="/realisations" variant="outline-light" size="lg">
                Voir nos réalisations
              </LinkButton>
            </div>
          </div>

          <div className="relative md:col-span-6 lg:col-span-6">
            <div className="hero-parallax md:-mr-4 lg:-mr-8">
              <HeroDrawing className="mx-auto w-full max-w-md text-ivoire/85 md:max-w-none" />
            </div>
          </div>
        </div>

        <div className="relative hidden justify-center pb-5 [@media(min-width:768px)_and_(min-height:960px)]:flex">
          <a href="#entreprise-title" className="group flex flex-col items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.3em] text-ivoire/50 hover:text-ivoire">
            Découvrir
            <ArrowDown aria-hidden className="size-4 motion-safe:animate-bounce" />
          </a>
        </div>

        {/* pôle index */}
        <nav aria-label="Nos cinq pôles" className="relative border-t border-ivoire/15 bg-charbon/80 backdrop-blur-sm">
          <ul className="container-archi grid grid-cols-2 md:grid-cols-5">
            {poles.map((p, i) => (
              <li key={p.slug} className={i === 4 ? "col-span-2 md:col-span-1" : undefined}>
                <Link
                  href={`/expertises/${p.slug}`}
                  className="group flex h-full items-start justify-between gap-3 border-ivoire/15 py-5 pr-4 transition-colors hover:text-sable md:border-l md:px-5 md:first:border-l-0 md:first:pl-0"
                >
                  <span>
                    <span className="block font-display text-xl text-terracotta-light">{p.number}</span>
                    <span className="mt-1 block text-sm font-semibold leading-snug">{p.shortTitle}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-ivoire/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sable" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Parallax>
    </section>
  );
}
