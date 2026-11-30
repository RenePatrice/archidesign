import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { TrackingForm } from "@/components/forms/tracking-form";

export const metadata: Metadata = {
  title: "Suivre ma demande",
  description: "Consultez l’état de votre demande de devis avec votre numéro de suivi.",
  alternates: { canonical: "/devis/suivi" },
  robots: { index: false },
};

export default function SuiviPage() {
  return (
    <>
      <PageHero
        eyebrow="Suivi"
        title="Où en est ma demande ?"
        intro="Saisissez le numéro de suivi reçu lors de votre demande et l’adresse e-mail utilisée."
        crumbs={[
          { href: "/devis", label: "Demander un devis" },
          { href: "/devis/suivi", label: "Suivi" },
        ]}
      />
      <section className="bg-ivoire pb-24 md:pb-32">
        <div className="container-archi">
          <div className="bg-blanc p-6 md:p-12">
            <TrackingForm />
          </div>
        </div>
      </section>
    </>
  );
}
