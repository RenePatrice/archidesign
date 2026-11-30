import type { Metadata } from "next";
import { getProjects } from "@/lib/data/public";
import { projectCategories } from "@/content/projects";
import { Breadcrumbs } from "@/components/site/page-hero";
import { ProjectsGrid } from "@/components/site/projects-grid";
import { CtaBand } from "@/components/site/cta-band";
import { Eyebrow } from "@/components/ui/section";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Réalisations",
  description:
    "Portfolio : architecture, construction, design intérieur, peinture, mobilier, impression, graphisme, calligraphie et dessin d’art.",
  alternates: { canonical: "/realisations" },
};

export default async function RealisationsPage() {
  const projects = await getProjects();
  const hasDemo = projects.some((p) => p.demo);
  const categories = projectCategories.filter((c) =>
    projects.some((p) => p.category === c.value),
  ).length;

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-paper">
        <div aria-hidden className="blueprint-dark absolute inset-0" />
        <div
          aria-hidden
          className="absolute -left-32 bottom-0 size-[30rem] rounded-full bg-forest/50 blur-3xl"
        />
        <div className="container-archi relative pb-16 pt-10 md:pb-24 md:pt-12">
          <Breadcrumbs
            items={[{ href: "/realisations", label: "Réalisations" }]}
            tone="dark"
          />
          <div className="mt-12 grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Eyebrow className="text-sun">Réalisations</Eyebrow>
              <h1 className="mt-6 text-display">
                Des projets,{" "}
                <em className="font-normal italic text-sun">racontés</em> de
                bout en bout.
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-paper/75">
                Architecture, construction, intérieurs, peinture, mobilier et
                arts graphiques : chaque étude de cas présente le contexte, les
                étapes et le résultat.
              </p>
            </div>
            {hasDemo ? null : (
              <dl className="flex gap-10 lg:col-span-4 lg:justify-end">
                <div>
                  <dt className="text-sm text-paper/60">Études de cas</dt>
                  <dd className="font-display text-5xl">{projects.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-paper/60">Catégories</dt>
                  <dd className="font-display text-5xl">{categories}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </section>

      <section
        aria-label="Liste des réalisations"
        className="bg-paper py-16 md:py-24"
      >
        <div className="container-archi">
          {hasDemo ? (
            <div className="mb-10 flex flex-col gap-4 rounded-[1.5rem] bg-sun/20 p-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
              <p className="max-w-3xl text-sm leading-relaxed text-ink">
                <strong>Portfolio en cours de constitution.</strong> Les fiches
                marquées « Exemple » illustrent la présentation d’une étude de
                cas ; elles seront remplacées par les réalisations
                d’ARCHI-DESIGN GUINÉE.
              </p>
              <LinkButton
                href="/devis"
                variant="dark"
                size="sm"
                className="shrink-0"
              >
                Confier un projet
              </LinkButton>
            </div>
          ) : null}
          <ProjectsGrid projects={projects} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
