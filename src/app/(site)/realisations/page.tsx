import type { Metadata } from "next";
import { getProjects } from "@/lib/data/public";
import { PageHero } from "@/components/site/page-hero";
import { ProjectsGrid } from "@/components/site/projects-grid";
import { CtaBand } from "@/components/site/cta-band";

export const metadata: Metadata = {
  title: "Réalisations",
  description:
    "Portfolio : architecture, construction, design intérieur, peinture, mobilier, impression, graphisme, calligraphie et dessin d’art.",
  alternates: { canonical: "/realisations" },
};

export default async function RealisationsPage() {
  const projects = await getProjects();
  const hasDemo = projects.some((p) => p.demo);
  return (
    <>
      <PageHero
        eyebrow="Réalisations"
        title="Portfolio"
        intro="Architecture, construction, intérieurs, peinture, mobilier et arts graphiques : chaque étude de cas présente le contexte, les étapes et le résultat."
        crumbs={[{ href: "/realisations", label: "Réalisations" }]}
        illustration="axonometric"
        caption="PL. — Axonométrie"
      />
      <section aria-label="Liste des réalisations" className="bg-ivoire pb-24 md:pb-32">
        <div className="container-archi">
          {hasDemo ? (
            <p className="mb-10 max-w-3xl border-l-2 border-terracotta bg-ivoire-deep px-5 py-4 text-sm leading-relaxed text-charbon-soft">
              <strong className="text-charbon">Portfolio en cours de constitution.</strong> Les fiches marquées « Exemple » illustrent la
              présentation d’une étude de cas ; elles seront remplacées par les réalisations d’ARCHI-DESIGN GUINÉE.
            </p>
          ) : null}
          <ProjectsGrid projects={projects} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
