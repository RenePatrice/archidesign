import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
};

/** TODO_CONFIRM — RCCM, NIF, capital, siège, directeur de publication et hébergeur à compléter. */
export default function MentionsLegalesPage() {
  const TBC = <em className="text-terracotta-deep">à compléter</em>;
  return (
    <>
      <PageHero eyebrow="Informations légales" title="Mentions légales" crumbs={[{ href: "/mentions-legales", label: "Mentions légales" }]} />
      <section className="bg-ivoire pb-24 md:pb-32">
        <div className="container-archi">
          <div className="prose-archi">
            <h2>Éditeur du site</h2>
            <ul>
              <li>Raison sociale : {site.legalName}</li>
              <li>Forme juridique : société à responsabilité limitée (SARL)</li>
              <li>Siège social : {site.contact.addressConfirmed ? site.contact.address : TBC}</li>
              <li>RCCM : {TBC}</li>
              <li>NIF : {TBC}</li>
              <li>Téléphone : {site.contact.phone ?? TBC}</li>
              <li>E-mail : {site.contact.email ?? TBC}</li>
              <li>Directeur de la publication : {TBC}</li>
            </ul>
            <h2>Hébergement</h2>
            <p>Hébergeur : {TBC}</p>
            <h2>Propriété intellectuelle</h2>
            <p>
              L’ensemble des contenus de ce site (textes, illustrations, plans, photographies, logos) est la propriété de {site.legalName} ou
              de leurs auteurs respectifs. Toute reproduction sans autorisation préalable est interdite.
            </p>
            <h2>Responsabilité</h2>
            <p>
              Les informations publiées sont fournies à titre indicatif. Les propositions, estimations et visuels présentés sur le site ne
              remplacent pas une étude technique professionnelle.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
