import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  alternates: { canonical: "/confidentialite" },
};

/** À faire valider juridiquement avant la mise en ligne. */
export default function ConfidentialitePage() {
  return (
    <>
      <PageHero
        eyebrow="Données personnelles"
        title="Politique de confidentialité"
        intro="Nous collectons uniquement les données nécessaires pour répondre à vos demandes."
        crumbs={[{ href: "/confidentialite", label: "Confidentialité" }]}
      />
      <section className="bg-ivoire pb-24 md:pb-32">
        <div className="container-archi">
          <div className="prose-archi">
            <h2>Responsable du traitement</h2>
            <p>
              {site.legalName}
              {site.contact.email ? `, joignable à l’adresse ${site.contact.email}` : ""}.
            </p>

            <h2>Données collectées</h2>
            <ul>
              <li>
                <strong>Demande de devis</strong> : pôle et prestation, description du besoin, localisation, budget et délai indicatifs,
                documents joints, nom, e-mail, téléphone, entreprise, mode de contact préféré.
              </li>
              <li>
                <strong>Formulaire de contact</strong> : nom, e-mail, téléphone (facultatif), objet et message.
              </li>
              <li>
                <strong>Données techniques</strong> : une empreinte anonymisée de l’adresse IP est utilisée temporairement pour limiter les
                abus (anti-spam). L’adresse IP n’est pas conservée en clair.
              </li>
            </ul>

            <h2>Finalités</h2>
            <p>
              Ces données servent exclusivement à traiter vos demandes, établir des devis, vous recontacter et assurer le suivi de vos
              projets. Elles ne sont ni vendues ni cédées à des tiers à des fins commerciales.
            </p>

            <h2>Base légale</h2>
            <p>Le traitement repose sur votre consentement, recueilli lors de l’envoi du formulaire.</p>

            <h2>Durée de conservation</h2>
            <p>
              Les demandes sont conservées le temps nécessaire à leur traitement et au suivi de la relation commerciale, puis archivées ou
              supprimées.
            </p>

            <h2>Destinataires et sous-traitants</h2>
            <p>
              Les données sont accessibles uniquement aux membres habilités de l’équipe, selon leur rôle. Elles sont hébergées par nos
              prestataires techniques (hébergement du site, base de données, envoi d’e-mails), qui agissent pour notre compte.
            </p>

            <h2>Sécurité</h2>
            <p>
              Accès authentifié et contrôlé par rôle, fichiers stockés dans un espace privé, échanges chiffrés (HTTPS), journalisation des
              actions administratives sensibles.
            </p>

            <h2>Vos droits</h2>
            <p>
              Vous pouvez demander l’accès, la rectification ou la suppression de vos données, ou retirer votre consentement, en nous
              contactant via la page Contact.
            </p>

            <h2>Cookies</h2>
            <p>
              Le site public n’utilise pas de cookies publicitaires ni de traceurs tiers. Des cookies techniques sont utilisés uniquement
              pour l’espace d’administration (authentification).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
