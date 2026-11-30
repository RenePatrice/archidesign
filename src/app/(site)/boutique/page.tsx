import type { Metadata } from "next";
import { shopCategories } from "@/content/shop";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { Illustration } from "@/components/illustrations";
import { LinkButton } from "@/components/ui/button";
import { Section, SectionHeader } from "@/components/ui/section";
import type { IllustrationKey } from "@/content/poles";

export const metadata: Metadata = {
  title: "Boutique",
  description: "Peintures et décoration, matériels de construction et matériels d’impression.",
  alternates: { canonical: "/boutique" },
};

const visuals: Record<string, IllustrationKey> = {
  "peinture-decoration": "paint",
  "materiels-construction": "tools",
  "materiels-impression": "print",
};

export default function BoutiquePage() {
  return (
    <>
      <PageHero
        eyebrow="Boutique — Commerce général"
        index="03"
        title="Peintures, matériels et fournitures."
        intro="Des produits sélectionnés par des professionnels qui les utilisent sur leurs propres chantiers et ateliers. La commande en ligne arrive bientôt : en attendant, demandez un devis, nous vous répondons avec les disponibilités."
        crumbs={[{ href: "/boutique", label: "Boutique" }]}
        illustration="products"
        caption="PL. 03 — Commerce général"
        tone="sable"
        strip={shopCategories.map((c) => ({ label: c.title, href: `#${c.slug}` }))}
        stripLabel="Catégories"
      >
        <LinkButton href="/devis?pole=commerce-general" size="lg">
          Demander un devis produits
        </LinkButton>
      </PageHero>

      <Section labelledBy="categories-title">
        <SectionHeader
          eyebrow="Catégories"
          id="categories-title"
          title="Le catalogue"
          intro="Catalogue en ligne, recherche, panier et suivi de commande sont en préparation."
        />
        <ul className="grid gap-8 md:grid-cols-3">
          {shopCategories.map((c) => (
            <li key={c.slug} id={c.slug} className="flex scroll-mt-28 flex-col bg-ivoire-deep">
              <div className="blueprint flex aspect-[4/3] items-center justify-center">
                <Illustration name={visuals[c.slug] ?? "products"} className="w-3/4 text-charbon/60" />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <h2 className="text-3xl">{c.title}</h2>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {c.items.map((item) => (
                    <li key={item} className="border border-charbon/20 px-3 py-1.5 text-xs font-semibold">
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <LinkButton
                    href={`/devis?pole=commerce-general&service=${c.serviceRef.split("/")[1]}`}
                    variant="outline"
                    className="w-full"
                  >
                    Demander un devis
                  </LinkButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand title="Une liste de matériel ?" text="Envoyez-nous votre liste ou votre projet : nous vous orientons vers les bonnes références." />
    </>
  );
}
