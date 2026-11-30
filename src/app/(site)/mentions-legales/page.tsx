import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHero } from "@/components/site/page-hero";
import { imagery } from "@/content/imagery";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
};

/** TODO_CONFIRM — RCCM, NIF, capital, siège, directeur de publication et hébergeur à compléter. */
export default function MentionsLegalesPage() {
  const TBC = <em className="text-forest-deep">à compléter</em>;
  return (
    <>
      <PageHero eyebrow="Informations légales" title="Mentions légales" crumbs={[{ href: "/mentions-legales", label: "Mentions légales" }]} />
      <section className="bg-paper pb-24 md:pb-32">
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
            <h2>Crédits photographiques</h2>
            <p>
              Les photographies marquées « Illustration » sont des images libres de droits (licence CC0, domaine public) utilisées à titre
              d’ambiance. Elles ne représentent pas des réalisations d’{site.shortName}.
            </p>
            <ul>
              {Object.entries(imagery).map(([key, img]) => (
                <li key={key}>
                  {img.alt} — {img.credit.creator ? `${img.credit.creator}, ` : ""}
                  <a href={img.credit.page} target="_blank" rel="noopener noreferrer" className="underline decoration-forest/30 underline-offset-4 hover:text-forest">
                    {img.credit.source}
                  </a>{" "}
                  ({img.credit.license})
                </li>
              ))}
            </ul>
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
