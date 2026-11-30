import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, FileText, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/site/page-hero";
import { DevisForm } from "@/components/forms/devis-form";
import { Eyebrow } from "@/components/ui/section";
import { TextLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Demander un devis",
  description:
    "Demande de devis en ligne : choisissez le pôle, décrivez votre besoin, joignez vos documents et recevez un numéro de suivi.",
  alternates: { canonical: "/devis" },
};

export default function DevisPage({ searchParams }: PageProps<"/devis">) {
  return (
    <section className="blueprint bg-ivoire pb-24 pt-10 md:pb-32 md:pt-14">
      <div className="container-archi">
        <Breadcrumbs items={[{ href: "/devis", label: "Demander un devis" }]} />
        <div className="grid-editorial mt-12 gap-y-14 md:mt-16">
          <aside className="col-span-4 md:col-span-4">
            <Eyebrow index="AD">Demande de devis</Eyebrow>
            <h1 className="mt-6 text-title">Décrivez votre projet.</h1>
            <p className="mt-6 leading-relaxed text-charbon-soft">
              Quatre étapes, quelques minutes. Votre demande est enregistrée immédiatement et vous recevez un numéro de suivi.
            </p>
            <ul className="mt-10 hidden space-y-5 text-sm md:block">
              <li className="flex gap-3">
                <FileText aria-hidden className="size-5 shrink-0 text-terracotta" />
                Joignez plans, photos ou fichiers à imprimer.
              </li>
              <li className="flex gap-3">
                <Clock aria-hidden className="size-5 shrink-0 text-terracotta" />
                Suivez l’avancement avec votre numéro <span className="whitespace-nowrap">AD-AAAA-XXXXXX</span>.
              </li>
              <li className="flex gap-3">
                <ShieldCheck aria-hidden className="size-5 shrink-0 text-terracotta" />
                Vos données servent uniquement à traiter votre demande.
              </li>
            </ul>
            <div className="mt-6 md:mt-10">
              <TextLink href="/devis/suivi">Suivre une demande existante</TextLink>
            </div>
          </aside>
          <div className="col-span-4 bg-blanc p-6 shadow-[0_1px_0_rgb(36_37_34/0.08)] md:col-span-8 md:p-12">
            <Suspense fallback={<div className="min-h-[32rem]" aria-busy="true" />}>
              <DevisFormWithParams searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

async function DevisFormWithParams({ searchParams }: Pick<PageProps<"/devis">, "searchParams">) {
  const sp = await searchParams;
  const pole = typeof sp.pole === "string" ? sp.pole : undefined;
  const service = typeof sp.service === "string" ? sp.service : undefined;
  return <DevisForm key={`${pole}-${service}`} defaultPole={pole} defaultService={service} />;
}
