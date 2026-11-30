import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { poles } from "@/content/poles";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { Illustration } from "@/components/illustrations";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Nos expertises",
  description:
    "Cinq pôles : architecture, BTP et design ; arts graphiques ; commerce général ; formation ; solutions intégrées.",
  alternates: { canonical: "/expertises" },
};

export default function ExpertisesPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos expertises"
        title="Cinq pôles, une chaîne de valeur complète."
        intro="Chaque pôle dispose de ses prestations, de ses méthodes et de ses équipes. Ensemble, ils permettent d’accompagner un projet de l’idée à la livraison."
        crumbs={[{ href: "/expertises", label: "Nos expertises" }]}
        photo="living"
        caption="Cinq pôles, un interlocuteur"
        strip={poles.map((p) => ({ label: p.shortTitle, href: `#${p.slug}` }))}
        stripLabel="Les cinq pôles"
      />
      <section aria-label="Pôles d’activité" className="bg-paper pb-24 md:pb-32">
        <div className="container-archi">
          <ul className="space-y-6">
            {poles.map((p, i) => {
              const dark = i % 2 === 1;
              return (
                <Reveal as="li" key={p.slug} className="scroll-mt-28">
                  <article
                    id={p.slug}
                    className={cn(
                      "grid-editorial gap-y-8 p-6 md:p-12",
                      dark ? "blueprint-dark bg-ink text-paper" : "bg-linen",
                    )}
                  >
                    <div className={cn("col-span-4 md:col-span-5", dark && "md:order-2 md:col-start-8")}>
                      <Illustration name={p.illustration} className={cn("w-full", dark ? "text-paper/60" : "text-ink/60")} />
                    </div>
                    <div className={cn("col-span-4 md:col-span-6", dark ? "md:order-1" : "md:col-start-7")}>
                      <p className={cn("eyebrow", dark ? "text-sun" : "text-forest")}>Pôle {p.number}</p>
                      <h2 className="mt-4 text-title">
                        <Link href={`/expertises/${p.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-8">
                          {p.title}
                        </Link>
                      </h2>
                      <p className={cn("mt-6 leading-relaxed", dark ? "text-paper/75" : "text-ink-soft")}>{p.intro}</p>
                      <ul className={cn("mt-8 border-t", dark ? "border-paper/15" : "border-ink/15")}>
                        {p.services.map((s) => (
                          <li key={s.slug} className={cn("border-b", dark ? "border-paper/15" : "border-ink/15")}>
                            <Link
                              href={`/expertises/${p.slug}/${s.slug}`}
                              className={cn(
                                "group flex items-center justify-between gap-4 py-3.5 text-[0.95rem] font-semibold transition-colors",
                                dark ? "hover:text-sand" : "hover:text-forest-deep",
                              )}
                            >
                              {s.title}
                              <ArrowUpRight aria-hidden className="size-4 shrink-0 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
