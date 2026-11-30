import type { Metadata } from "next";
import { getNews } from "@/lib/data/public";
import { PageHero } from "@/components/site/page-hero";
import { NewsCard } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";

export const metadata: Metadata = {
  title: "Actualités et conseils",
  description: "Conseils d’architecture, tendances design, peinture, innovations BTP et actualités d’ARCHI-DESIGN GUINÉE.",
  alternates: { canonical: "/actualites" },
};

export default async function ActualitesPage() {
  const posts = await getNews();
  const [first, ...rest] = posts;
  return (
    <>
      <PageHero
        eyebrow="Actualités"
        title="Le journal"
        intro="Conseils d’architecture, tendances design, peinture, innovations BTP et actualités de l’entreprise."
        crumbs={[{ href: "/actualites", label: "Actualités" }]}
        illustration="print"
        caption="PL. — Le journal"
      />
      <section aria-label="Articles" className="bg-ivoire pb-24 md:pb-32">
        <div className="container-archi">
          {first ? (
            <div className="grid-editorial mb-16">
              <div className="col-span-4 md:col-span-8">
                <NewsCard post={first} headingLevel={2} />
              </div>
            </div>
          ) : (
            <p className="text-charbon-soft">Aucun article pour le moment.</p>
          )}
          <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug}>
                <NewsCard post={post} headingLevel={2} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
